import dompdf from "dompdf.js";

export default function App() {
  const loadFontBase64 = async () => {
    try {
      const fontUrl = new URL("./fonts/NotoSansSC-VariableFont_wght.ttf", import.meta.url).href;
      const response = await fetch(fontUrl);
      if (!response.ok) {
        throw new Error("font load failed");
      }
      const blob = await response.blob();
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            const parts = reader.result.split(",");
            resolve(parts[1] ?? "");
          } else {
            reject(new Error("invalid font reader result"));
          }
        };
        reader.onerror = () => {
          reject(reader.error ?? new Error("font file read error"));
        };
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error("【提娜佳】字体加载失败:", error);
      return "";
    }
  };

  // 封装PDF导出函数
  const exportToPdf = async () => {
    try {
      // 捕获指定DOM节点（id="capture"）
      const captureDom = document.querySelector("#capture");

      const fontBase64 = await loadFontBase64();
      const options = {
        useCORS: true,
        format: "a4",
        pagination: true,
        scale: 2,
      };
      if (fontBase64) {
        options.fontConfig = {
          fontFamily: "Noto Sans SC",
          fontBase64,
          fontStyle: "normal",
          fontWeight: 400,
        };
      }

      // 调用dompdf生成PDF Blob
      const blob = await dompdf(captureDom, options);
      // 生成临时URL并创建a标签下载
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "example.pdf"; // PDF文件名
      document.body.appendChild(a);
      a.click();
      // 清理临时资源
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("【提娜佳】PDF导出失败：", err);
    }
  };

  return (
    <div
      id="capture"
      style={{
        display: "flex",
        flexDirection: "column", // 垂直排列内容+按钮
        justifyContent: "center",
        alignItems: "center",
        width: "800px", // 设定固定宽度以保证排版一致
        minHeight: "100vh",
        gap: "20px", // 内容和按钮间距
      }}
    >
      <div style={{ fontSize: "24px", fontFamily: "Noto Sans SC" }}>这是一个 React 应用！(中文测试)</div>
      {/* 导出PDF按钮，点击触发函数 */}
      <button onClick={exportToPdf} style={{ padding: "8px 16px", cursor: "pointer" }}>
        导出为PDF
      </button>
    </div>
  );
}
