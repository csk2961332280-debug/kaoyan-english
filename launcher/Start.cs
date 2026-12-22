using System;
using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("双击启动研墨")]
[assembly: AssemblyProduct("研墨英语模考 · 普通版")]
[assembly: AssemblyDescription("使用默认浏览器打开本地研墨英语模考网页")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

internal static class YanmoStart
{
    const string Title = "研墨英语模考 · 普通版";
    const string Folder = "研墨文件（含网页版）";
    const string ReadMe = "请先将 ZIP 全部解压，再双击「双击启动研墨」。\r\n\r\n请把启动图标和「" + Folder + "」放在同一个文件夹里。";
    const string Fallback = "未能打开默认浏览器。\r\n\r\n请打开「" + Folder + "」，用浏览器打开「双击打开网页版.html」。";

    internal static ProcessStartInfo Page(string root)
    {
        string content = Path.Combine(root, Folder, "网页资源");
        string[] required = { "index.html", "app.js", "style.css", "study.js", "study.css",
            "charts.js", "charts.css", @"assets\logo.svg", @"assets\icons.js", @"assets\campus.svg",
            @"data\papers.js", @"data\additions.js", "核验报告.html" };
        foreach (string name in required)
            if (!File.Exists(Path.Combine(content, name))) return null;
        if (!Directory.Exists(Path.Combine(content, "library"))) return null;
        for (int i = 1980; i <= 2027; i++)
        {
            if (!File.Exists(Path.Combine(content, "data", "lesson-" + i + ".js"))) return null;
            if (i >= 2010 && !File.Exists(Path.Combine(content, "data", "lesson-1" + i + ".js"))) return null;
        }
        return new ProcessStartInfo {
            FileName = Path.Combine(content, "index.html"),
            WorkingDirectory = content, UseShellExecute = true, Verb = "open"
        };
    }

    [STAThread]
    private static int Main()
    {
        try
        {
            ProcessStartInfo page = Page(AppDomain.CurrentDomain.BaseDirectory);
            if (page == null)
            {
                MessageBox.Show("没有找到完整的研墨文件。\r\n\r\n" + ReadMe, Title, MessageBoxButtons.OK, MessageBoxIcon.Information);
                return 1;
            }
            using (Process opened = Process.Start(page)) { }
            return 0;
        }
        catch (Win32Exception) { }
        catch (InvalidOperationException) { }
        catch (UnauthorizedAccessException) { }
        catch (IOException) { }
        MessageBox.Show(Fallback, Title, MessageBoxButtons.OK, MessageBoxIcon.Information);
        return 2;
    }
}