import { useRef, useEffect } from "react";
import Quill from "quill";
import "quill/dist/quill.snow.css";

export default function HtmlEditor({ value = "", onChange, placeholder = "Viết mô tả..." }) {
  const containerRef = useRef(null);
  const quillRef = useRef(null);
  const skipNextChange = useRef(false);

  useEffect(() => {
    if (quillRef.current || !containerRef.current) return;

    quillRef.current = new Quill(containerRef.current, {
      theme: "snow",
      placeholder,
      modules: {
        toolbar: {
          container: [
            [{ header: [2, 3, false] }],
            ["bold", "italic", "underline"],
            [{ list: "ordered" }, { list: "bullet" }],
            ["blockquote", "link", "image"],
            ["clean"],
          ],
          handlers: {
            image: () => {
              const input = document.createElement("input");
              input.type = "file";
              input.accept = "image/*";
              input.click();
              input.onchange = async () => {
                const file = input.files?.[0];
                if (!file) return;
                try {
                  const formData = new FormData();
                  formData.append("files", file);
                  const token = localStorage.getItem("token");
                  const res = await fetch("/api/upload", {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` },
                    body: formData,
                  });
                  const { urls } = await res.json();
                  if (urls?.[0]) {
                    const range = quillRef.current.getSelection(true);
                    quillRef.current.insertEmbed(range.index, "image", urls[0]);
                    quillRef.current.setSelection(range.index + 1);
                  }
                } catch { /* ignore upload errors */ }
              };
            },
          },
        },
      },
    });

    if (value) quillRef.current.root.innerHTML = value;

    quillRef.current.on("text-change", () => {
      if (skipNextChange.current) { skipNextChange.current = false; return; }
      const html = quillRef.current.root.innerHTML;
      onChange?.(html === "<p><br></p>" ? "" : html);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external value → editor (form reset / initial load)
  useEffect(() => {
    const q = quillRef.current;
    if (!q) return;
    const incoming = value || "";
    if (q.root.innerHTML !== incoming) {
      skipNextChange.current = true;
      q.root.innerHTML = incoming;
    }
  }, [value]);

  return (
    <div style={{ background: "#fff", borderRadius: 8, overflow: "hidden" }}>
      <div ref={containerRef} style={{ minHeight: 220 }} />
    </div>
  );
}
