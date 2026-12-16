using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;

// Hand-drawn CJ monogram, independent of installed fonts.
internal static class DrawIcon
{
    static GraphicsPath Tile()
    {
        var path = new GraphicsPath();
        path.AddArc(5, 5, 95, 95, 180, 90);
        path.AddArc(156, 5, 95, 95, 270, 90);
        path.AddArc(156, 156, 95, 95, 0, 90);
        path.AddArc(5, 156, 95, 95, 90, 90);
        path.CloseFigure();
        return path;
    }

    static GraphicsPath LetterC()
    {
        var path = new GraphicsPath();
        path.AddLine(145, 65, 132, 100);
        path.AddLine(132, 100, 104, 100);
        path.AddBezier(104, 100, 83, 100, 76, 112, 72, 126);
        path.AddBezier(72, 126, 69, 136, 75, 142, 84, 142);
        path.AddLine(84, 142, 117, 142);
        path.AddLine(117, 142, 103, 177);
        path.AddLine(103, 177, 72, 177);
        path.AddBezier(72, 177, 42, 177, 26, 153, 37, 120);
        path.AddBezier(37, 120, 49, 84, 72, 65, 106, 65);
        path.CloseFigure();
        return path;
    }

    static GraphicsPath LetterJ()
    {
        var path = new GraphicsPath();
        path.AddLine(156, 65, 226, 65);
        path.AddLine(226, 65, 195, 147);
        path.AddBezier(195, 147, 178, 191, 159, 203, 119, 203);
        path.AddLine(119, 203, 77, 203);
        path.AddLine(77, 203, 84, 186);
        path.AddLine(84, 186, 112, 186);
        path.AddBezier(112, 186, 139, 186, 144, 173, 155, 145);
        path.AddLine(155, 145, 172, 100);
        path.AddLine(172, 100, 143, 100);
        path.CloseFigure();
        return path;
    }

    static Bitmap Render(int size)
    {
        using (var art = new Bitmap(size * 4, size * 4, PixelFormat.Format32bppArgb))
        using (var g = Graphics.FromImage(art))
        using (var tile = Tile())
        using (var c = LetterC())
        using (var j = LetterJ())
        using (var baseInk = new LinearGradientBrush(new Rectangle(0, 0, 256, 256),
                   Color.FromArgb(27, 63, 94), Color.FromArgb(9, 23, 43), 75))
        using (var gold = new LinearGradientBrush(new Rectangle(0, 0, 256, 256),
                   Color.FromArgb(255, 231, 100), Color.FromArgb(255, 159, 21), 70))
        using (var cream = new SolidBrush(Color.FromArgb(255, 251, 230)))
        using (var accent = new SolidBrush(Color.FromArgb(76, 209, 191)))
        {
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.ScaleTransform(art.Width / 256f, art.Height / 256f);
            g.FillPath(baseInk, tile);
            g.FillPath(cream, c);
            g.FillPath(gold, j);
            if (size >= 32)
            {
                g.FillPolygon(accent, new[] {new Point(121, 43), new Point(213, 43),
                    new Point(208, 54), new Point(90, 54)});
                g.FillPolygon(accent, new[] {new Point(56, 186), new Point(73, 186),
                    new Point(66, 203), new Point(49, 203)});
            }
            var result = new Bitmap(size, size, PixelFormat.Format32bppArgb);
            using (var small = Graphics.FromImage(result))
            {
                small.CompositingMode = CompositingMode.SourceCopy;
                small.InterpolationMode = InterpolationMode.HighQualityBicubic;
                small.PixelOffsetMode = PixelOffsetMode.HighQuality;
                small.DrawImage(art, 0, 0, size, size);
            }
            return result;
        }
    }

    public static void Main(string[] args)
    {
        int[] sizes = {16, 20, 24, 32, 40, 48, 64, 96, 128, 256};
        var entries = new byte[sizes.Length][];
        for (int i = 0; i < sizes.Length; i++)
        using (var image = Render(sizes[i]))
        using (var stream = new MemoryStream())
        {
            image.Save(stream, ImageFormat.Png);
            entries[i] = stream.ToArray();
            if (sizes[i] == 256) File.WriteAllBytes(Path.Combine(args[0], "Icon.png"), entries[i]);
        }
        using (var w = new BinaryWriter(File.Create(Path.Combine(args[0], "Icon.ico"))))
        {
            w.Write((ushort)0);
            w.Write((ushort)1);
            w.Write((ushort)sizes.Length);
            int offset = 6 + 16 * sizes.Length;
            for (int i = 0; i < sizes.Length; i++)
            {
                w.Write((byte)(sizes[i] % 256));
                w.Write((byte)(sizes[i] % 256));
                w.Write((ushort)0);
                w.Write((ushort)1);
                w.Write((ushort)32);
                w.Write(entries[i].Length);
                w.Write(offset);
                offset += entries[i].Length;
            }
            foreach (var entry in entries) w.Write(entry);
        }
    }
}
