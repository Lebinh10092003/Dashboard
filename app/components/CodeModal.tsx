"use client";

import { useEffect } from "react";

const APPS_SCRIPT_CODE = `const SHEET_ID = 'DAN_ID_GOOGLE_SHEET_VAO_DAY';
const SECRET_KEY = 'THAY_BANG_MA_BI_MAT_CUA_BAN';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    if (data.secret !== SECRET_KEY) return json({ ok: false, error: 'Sai mã bí mật' });
    const ss = SpreadsheetApp.openById(SHEET_ID);
    replaceData(ss, 'Tong_quan', [
      ['Thời gian đồng bộ','Tổng tương tác','Bình luận','Chia sẻ','Bài đăng'],
      [data.syncedAt, data.summary.interactions, data.summary.comments, data.summary.shares, data.summary.posts]
    ]);
    replaceData(ss, 'Bai_dang', [
      ['Mã bài','Nền tảng','Trang','Ngày đăng','Nội dung','Lượt thích','Bình luận','Chia sẻ','Tiếp cận','Tổng tương tác'],
      ...data.posts.map(p => [p.id,p.network,p.page,p.date,p.content,p.likes,p.comments,p.shares,p.reach,p.likes+p.comments+p.shares])
    ]);
    return json({ ok: true, rows: data.posts.length });
  } catch (err) { return json({ ok: false, error: String(err) }); }
}
function replaceData(ss, name, values) {
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  sheet.clearContents();
  sheet.getRange(1,1,values.length,values[0].length).setValues(values);
  sheet.setFrozenRows(1);
  sheet.getRange(1,1,1,values[0].length).setFontWeight('bold').setBackground('#EAF2FF');
  sheet.autoResizeColumns(1,values[0].length);
}
function json(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }`;

interface CodeModalProps {
  onClose: () => void;
  onToast: (message: string) => void;
}

export default function CodeModal({ onClose, onToast }: CodeModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function copy() {
    await navigator.clipboard.writeText(APPS_SCRIPT_CODE);
    onToast("Đã sao chép mã Apps Script");
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="code-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="code-modal-title"
      >
        <div className="modal-head">
          <div>
            <h2 id="code-modal-title">Mã kết nối Google Sheets</h2>
            <p>Thay SHEET_ID và SECRET_KEY trước khi triển khai.</p>
          </div>
          <button onClick={onClose} aria-label="Đóng modal">
            ×
          </button>
        </div>
        <pre>
          <code>{APPS_SCRIPT_CODE}</code>
        </pre>
        <div className="modal-footer">
          <button className="primary-outline" onClick={onClose}>
            Đóng
          </button>
          <button className="sync-btn compact" onClick={() => void copy()}>
            Sao chép mã
          </button>
        </div>
      </div>
    </div>
  );
}
