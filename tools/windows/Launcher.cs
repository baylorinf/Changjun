using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Security.Cryptography;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("长郡 · 放学后")]
[assembly: AssemblyProduct("长郡 · 放学后")]
[assembly: AssemblyDescription("Changjun After School")]
[assembly: AssemblyVersion("1.0.0.0")]

internal static class Launcher
{
    public const string Title = "长郡 · 放学后";
#if SMOKE_TEST
    public static readonly string Root = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "TestData");
#else
    public static readonly string Root = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "ChangjunAfterSchool");
#endif
    public static readonly string WebRoot = Path.Combine(Root, "Game");
    private static readonly string Runtime = Path.Combine(Root, "Runtime", Package.Sdk);

    static Stream Asset(string name)
    {
        Stream stream = Assembly.GetExecutingAssembly().GetManifestResourceStream(name);
        if (stream == null) throw new FileNotFoundException(name);
        return stream;
    }

    // Keep managed SDK assemblies in the executable. The native loader requires a disk path.
    static Assembly LoadSdk(object sender, ResolveEventArgs e)
    {
        var name = new AssemblyName(e.Name).Name;
        if (name != "Microsoft.Web.WebView2.Core" && name != "Microsoft.Web.WebView2.WinForms")
            return null;
        using (var src = Asset(name + ".dll"))
        using (var buf = new MemoryStream())
        {
            src.CopyTo(buf);
            return Assembly.Load(buf.ToArray());
        }
    }

    static string Digest(string path)
    {
        using (var sha = SHA256.Create())
        using (var src = File.OpenRead(path))
            return BitConverter.ToString(sha.ComputeHash(src)).Replace("-", "");
    }

    static void Unpack(string name, string path, string digest, bool compressed)
    {
        if (File.Exists(path) && Digest(path) == digest) return;
        var temp = path + "." + Guid.NewGuid().ToString("N") + ".tmp";
        try
        {
            using (var source = Asset(name))
            using (var dst = File.Create(temp))
            {
                if (compressed)
                {
                    using (var zip = new GZipStream(source, CompressionMode.Decompress))
                        zip.CopyTo(dst);
                }
                else source.CopyTo(dst);
            }
            if (Digest(temp) != digest) throw new InvalidDataException("文件校验失败 " + name);
            if (File.Exists(path)) File.Replace(temp, path, null);
            else File.Move(temp, path);
        }
        catch (IOException)
        {
            // Another launch may have finished the same extraction first.
            if (!File.Exists(path) || Digest(path) != digest) throw;
        }
        finally
        {
            if (File.Exists(temp)) File.Delete(temp);
        }
    }

    [STAThread]
    static void Main()
    {
        AppDomain.CurrentDomain.AssemblyResolve += LoadSdk;
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        try
        {
            Directory.CreateDirectory(WebRoot);
            Unpack("Game.gz", Path.Combine(WebRoot, "index.html"), Package.Game, true);
            Directory.CreateDirectory(Runtime);
            Unpack("WebView2Loader.dll", Path.Combine(Runtime, "WebView2Loader.dll"), Package.Loader, false);
            Unpack("LICENSE.txt", Path.Combine(Runtime, "LICENSE.txt"), Package.License, false);
            Unpack("NOTICE.txt", Path.Combine(Runtime, "NOTICE.txt"), Package.Notice, false);
            ShowGame();
        }
        catch (Exception ex) { Fallback(ex); }
    }

    [MethodImpl(MethodImplOptions.NoInlining)]
    static void ShowGame()
    {
        CoreWebView2Environment.SetLoaderDllFolderPath(Runtime);
        using (var window = new GameWindow()) Application.Run(window);
    }

    internal static void Fallback(Exception ex)
    {
#if SMOKE_TEST
        Smoke.Fail(ex);
#else
        var page = Path.Combine(WebRoot, "index.html");
        try
        {
            if (File.Exists(page) && Digest(page) == Package.Game)
            {
                Process.Start(new ProcessStartInfo(page) { UseShellExecute = true });
                return;
            }
        }
        catch (Exception error) { ex = error; }
        MessageBox.Show("游戏启动失败。请直接用 Edge 或 Chrome 打开随附的 HTML 文件。\n\n" +
            ex.Message, Title, MessageBoxButtons.OK, MessageBoxIcon.Error);
#endif
    }
}

internal sealed partial class GameWindow : Form
{
    const string Host = "play.changjun.example";
    const string Origin = "https://" + Host + "/";
    readonly WebView2 view;
    bool fullScreen, f11Down, failed;
    Rectangle restoredBounds;
    FormWindowState restoredState;

    public GameWindow()
    {
        Text = Launcher.Title;
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        AutoScaleMode = AutoScaleMode.None;
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(13, 29, 49);
        var area = Screen.FromPoint(Cursor.Position).WorkingArea;
        var width = (int)Math.Min(area.Width * 0.88, Math.Max(450, area.Height - 102) * 16.0 / 9);
        ClientSize = new Size(width, width * 9 / 16);
        MinimumSize = new Size(Math.Min(width, 780), Math.Min(ClientSize.Height, 460));
        view = new WebView2
        {
            Dock = DockStyle.Fill, DefaultBackgroundColor = BackColor,
            AllowExternalDrop = false
        };
        Controls.Add(view);
        view.KeyDown += OnWebKeyDown;
        view.KeyUp += delegate(object sender, KeyEventArgs e) {
            if (e.KeyCode == Keys.F11) f11Down = false;
        };
        Deactivate += delegate { f11Down = false; };
#if SMOKE_TEST
        ShowInTaskbar = false;
        Opacity = 0;
#endif
    }

    protected override async void OnShown(EventArgs e)
    {
        base.OnShown(e);
        try
        {
            var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Launcher.Root, "Profile"));
            if (IsDisposed) return;
            await view.EnsureCoreWebView2Async(env);
            if (IsDisposed) return;
            var core = view.CoreWebView2;
            var settings = core.Settings;
            settings.AreDefaultContextMenusEnabled = false;
            settings.AreBrowserAcceleratorKeysEnabled = false;
            settings.AreDevToolsEnabled = false;
            settings.AreHostObjectsAllowed = false;
            settings.IsStatusBarEnabled = false;
            settings.IsZoomControlEnabled = false;
            settings.IsPinchZoomEnabled = false;
            settings.IsSwipeNavigationEnabled = false;
            settings.IsWebMessageEnabled = false;
            core.SetVirtualHostNameToFolderMapping(Host, Launcher.WebRoot, CoreWebView2HostResourceAccessKind.Deny);
            core.NewWindowRequested += (s, a) => a.Handled = true;
            core.NavigationStarting += (s, a) => {
                if (!a.Uri.StartsWith(Origin, StringComparison.OrdinalIgnoreCase)) a.Cancel = true;
            };
            core.NavigationCompleted += (s, a) => {
                if (!a.IsSuccess && a.WebErrorStatus != CoreWebView2WebErrorStatus.OperationCanceled)
                    OpenFallback(new IOException(a.WebErrorStatus.ToString()));
                else if (!IsDisposed) view.Focus();
            };
            core.WindowCloseRequested += (s, a) => BeginInvoke((Action)Close);
            core.ContainsFullScreenElementChanged += (s, a) => SetFullScreen(core.ContainsFullScreenElement);
#if SMOKE_TEST
            Smoke.Attach(this, core);
#endif
            core.Navigate(Origin + "index.html?v=" + Package.Game.Substring(0, 20));
        }
        catch (Exception ex) { if (!IsDisposed) OpenFallback(ex); }
    }

    void OpenFallback(Exception ex)
    {
        if (failed || IsDisposed) return;
        failed = true;
        Launcher.Fallback(ex);
        BeginInvoke((Action)Close);
    }

    void OnWebKeyDown(object sender, KeyEventArgs e)
    {
        if (e.KeyCode != Keys.F11) return;
        e.Handled = true;
        if (f11Down) return;
        f11Down = true;
        // Queue changes outside WebView2's synchronous accelerator callback.
        BeginInvoke((Action)delegate {
            if (IsDisposed) return;
            if (view.CoreWebView2 != null && view.CoreWebView2.ContainsFullScreenElement)
                view.CoreWebView2.ExecuteScriptAsync("document.fullscreenElement && document.exitFullscreen()");
            else SetFullScreen(!fullScreen);
        });
    }

    void SetFullScreen(bool on)
    {
        if (fullScreen == on || IsDisposed) return;
        fullScreen = on;
        SuspendLayout();
        if (on)
        {
            var screen = Screen.FromControl(this).Bounds;
            restoredState = WindowState;
            restoredBounds = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
            WindowState = FormWindowState.Normal;
            FormBorderStyle = FormBorderStyle.None;
            Bounds = screen;
        }
        else
        {
            FormBorderStyle = FormBorderStyle.Sizable;
            Bounds = restoredBounds;
            WindowState = restoredState;
        }
        ResumeLayout(true);
        view.Focus();
    }
}
