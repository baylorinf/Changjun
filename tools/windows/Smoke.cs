// Compiled only by test.ps1. It never touches the installed game's local data.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;

internal static class Smoke
{
    static readonly string Log = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "smoke.log");

    public static void Fail(Exception ex)
    {
        File.AppendAllText(Log, "FAIL " + ex + Environment.NewLine);
        Environment.ExitCode = 1;
    }

    internal static void Require(bool success, string description)
    {
        if (!success) throw new InvalidDataException(description);
        File.AppendAllText(Log, "PASS " + description + Environment.NewLine);
    }

    internal static void Attach(GameWindow form, CoreWebView2 core)
    {
        var args = Environment.GetCommandLineArgs();
        int run = args.Length == 3 && args[1] == "--game" ? int.Parse(args[2]) : 0;
        // Do not capture system input or play sound on the desktop.
        core.IsMuted = true;
        form.PrepareSmoke();
        var result = new TaskCompletionSource<bool>();
        string png = Path.Combine(Launcher.Root, "校园照片-" + Guid.NewGuid().ToString("N") + ".png");
        core.DownloadStarting += (sender, a) => {
            a.ResultFilePath = png;
            a.Handled = true;
            a.DownloadOperation.StateChanged += (s, e) => {
                var state = a.DownloadOperation.State;
                if (state != CoreWebView2DownloadState.InProgress)
                    result.TrySetResult(state == CoreWebView2DownloadState.Completed);
            };
        };
        core.NavigationCompleted += async (s, e) => {
            try
            {
                Require(e.IsSuccess, "navigation");
                if (run != 0)
                {
                    await TestGame(core, run, result.Task, png);
                    return;
                }
                var ready = await core.ExecuteScriptAsync("window.probe()");
                File.AppendAllText(Log, ready + Environment.NewLine);
                Require(ready.Contains("\"rendered\":true"), "WebGL2 readback");
                Require(ready.Contains("\"sound\":true"), "WebAudio");
                Require(ready.Contains("\"secure\":true"), "local secure origin");
                Require(ready.Contains("\"size\":true"), "full HTML payload");
                await form.CheckFullScreen();
                await core.ExecuteScriptAsync("window.snapshot()");
                await Task.WhenAny(result.Task, Task.Delay(7000));
                Require(result.Task.IsCompleted && result.Task.Result, "PNG download");
                using (var image = Image.FromFile(png))
                    Require(image.Width == 32 && image.Height == 24, "PNG dimensions");
            }
            catch (Exception ex) { Fail(ex); }
            finally { form.BeginInvoke((Action)form.Close); }
        };
    }

    // The test host loads the unchanged release HTML. No window.g, debug bundle,
    // direct game function calls, synthetic save data or foreground keystrokes.
    static async Task WaitForTitle(CoreWebView2 core)
    {
        var timer = Stopwatch.StartNew();
        while (timer.Elapsed.TotalSeconds < 100)
        {
            string state = await core.ExecuteScriptAsync(@"(() => {
              if (window.failed || !document.querySelector('#fatal').hidden)
                return window.failed || document.querySelector('#fatal').innerText;
              if (!window.ready || !document.querySelector('#load').hidden) return false;
              const gl = document.getElementById('view').getContext('webgl2');
              return (document.title.includes('长郡') && isSecureContext &&
                !!gl && !gl.isContextLost() && gl.drawingBufferWidth >= 320 &&
                gl.drawingBufferHeight >= 180) || 'WebGL2 or title missing';
            })()");
            if (state == "true")
            {
                Require(true, "WebGL2 game ready in " + timer.ElapsedMilliseconds + " ms");
                return;
            }
            if (state != "false") throw new InvalidDataException("Game startup failed: " + state);
            await Task.Delay(200);
        }
        string diagnostic = await core.ExecuteScriptAsync(
            "({hidden:document.hidden,phase:document.querySelector('#phase')?.textContent,error:window.failed})");
        throw new TimeoutException("Game did not reach title " + diagnostic);
    }

    static async Task Press(CoreWebView2 core, string code)
    {
        var accepted = await core.ExecuteScriptAsync(@"(() => {
            const code = '" + code + @"';
            const options = {code, key:code.startsWith('Key') ? code[3].toLowerCase() : code,
                cancelable:true,bubbles:true};
            const target = document.getElementById('hud');
            const consumed = !target.dispatchEvent(new KeyboardEvent('keydown',options));
            target.dispatchEvent(new KeyboardEvent('keyup',options));
            return consumed;
        })()");
        Require(accepted == "true", "game handled " + code);
    }

    // Sample the scene separately from the title's opaque left-hand menu.
    static void CheckImage(string file, bool title)
    {
        using (var picture = new Bitmap(file))
        {
            int min = 255, max = 0, gold = 0;
            for (int i = 0; i < 64; i++)
            for (int j = 0; j < 36; j++)
            {
                Color c = picture.GetPixel((2 * i + 1) * picture.Width / 128,
                    (2 * j + 1) * picture.Height / 72);
                if (title && i < 32)
                {
                    if (c.R > 210 && c.G > 145 && c.G < 239 && c.B < 125) gold++;
                    continue;
                }
                int brightness = (c.R + 2 * c.G + c.B) / 4;
                min = Math.Min(min, brightness);
                max = Math.Max(max, brightness);
            }
            Require(picture.Width >= 320 && picture.Height >= 180 && max - min > 60,
                (title ? "rendered title scene " : "nonblank game photo ") +
                picture.Width + "x" + picture.Height);
            if (title) Require(gold > 10, "highlighted title menu");
        }
    }

    static async Task TestGame(CoreWebView2 core, int run, Task<bool> downloaded, string photo)
    {
        await WaitForTitle(core);
        string title = Path.Combine(Launcher.Root, "Title-" + run + ".png");
        using (var stream = File.Create(title))
            await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, stream);
        CheckImage(title, true);
        const string saved = "JSON.parse(localStorage.getItem('cj.after.school.1'))";
        var expected = run == 1 ? "s === null" :
            "s?.played === 1 && s.prefs.outfit === 1 && s.prefs.music === false";
        Require(await core.ExecuteScriptAsync("(s => " + expected + ")(" + saved + ")") == "true",
            run == 1 ? "fresh isolated profile" : "progress and outfit survived relaunch");
        await Press(core, "Enter");
        await Press(core, "KeyC");
        await Press(core, "KeyB");
        var check = "(s => s?.played === " + run + " && s.chapter === 0 && s.prefs.outfit === " +
                    run + " && s.prefs.music === " + (run == 1 ? "false" : "true") + ")(" + saved + ")";
        Require(await core.ExecuteScriptAsync(check) == "true", "game save " + run);
        await Press(core, "KeyP");
        await Task.WhenAny(downloaded, Task.Delay(15000));
        Require(downloaded.IsCompleted && downloaded.Result, "downloaded in-game photo");
        CheckImage(photo, false);
        using (var image = Image.FromFile(photo))
        {
            var size = await core.ExecuteScriptAsync(
                "((c) => [c.width, c.height])(document.getElementById('view'))");
            Require(size == "[" + image.Width + "," + image.Height + "]", "photo matches WebGL canvas");
        }
        Require(await core.ExecuteScriptAsync(
            "!window.failed && document.querySelector('#fatal').hidden") == "true", "no game error");
    }
}

internal sealed partial class GameWindow
{
    protected override bool ShowWithoutActivation { get { return true; } }

    internal void PrepareSmoke()
    {
        // The release host focuses the view on load. Skip that in the isolated test.
        view.Enabled = false;
    }

    public async Task CheckFullScreen()
    {
        var before = Bounds;
        var display = Screen.FromControl(this).Bounds;
        var down = new KeyEventArgs(Keys.F11);
        OnWebKeyDown(view, down);
        OnWebKeyDown(view, down); // Simulate key repeat.
        await Task.Delay(200);
        Smoke.Require(down.Handled && FormBorderStyle == FormBorderStyle.None && Bounds == display,
            "fullscreen callback");
        f11Down = false;
        OnWebKeyDown(view, new KeyEventArgs(Keys.F11));
        await Task.Delay(200);
        Smoke.Require(FormBorderStyle == FormBorderStyle.Sizable && Bounds == before, "window restore");
    }
}
