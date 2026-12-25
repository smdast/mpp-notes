import {Button} from "../PadUI";
import {FloatingBanner} from "../FloatingBanner";
import { Cloud, X, RefreshCw } from "lucide-react";
import type { useDriveSync } from "./useDriveSync";
export function DrivePanel({
  drive,
}: {
  drive: ReturnType<typeof useDriveSync>;
}) {
  return (
    <section className="drive-panel inline-drive">
        <span className="modal-symbol">
          <Cloud size={23} />
        </span>
        <h2 id="drive-title">Google Drive自動同期</h2>
        <p>
          接続すると、この端末内の全ノートとフォルダーを、選んだGoogleアカウントのアプリ専用領域へ自動同期します。
        </p>
        <p>
          元PDFと変更履歴も同期します。データの利用・保存・削除については
          <a href="./privacy.html" target="_blank" rel="noreferrer">プライバシーポリシー</a>
          をご確認ください。
        </p>
        <div className="drive-status" role="status">
          <b>{drive.status}</b>
          {drive.account && <span>{drive.account}</span>}
          {drive.conflicts > 0 && <span>解決した競合：{drive.conflicts} 件</span>}
        </div>
        {drive.message && (
          <FloatingBanner key={drive.message} status="warning" role="alert" title={drive.message}/>
        )}
        <div className="drive-actions">
          {!drive.connected ? (
            <Button
              variant="filled"
              disabled={!drive.clientId || !drive.authReady || drive.working}
              onClick={drive.connect}
            >
              Googleに接続して同期
            </Button>
          ) : (
            <>
              <Button
                variant="filled"
                disabled={drive.working}
                onClick={drive.sync}
               icon={<RefreshCw/>}>
                今すぐ同期
              </Button>
              {(drive.status.includes("再接続") ||
                drive.message.includes("再接続")) && (
                <Button
                  disabled={drive.working || !drive.authReady}
                  onClick={drive.connect}
                >
                  Googleに再接続
                </Button>
              )}
              <Button disabled={drive.working} onClick={drive.disconnect}>
                接続を解除
              </Button>
            </>
          )}
        </div>
        <details className="drive-instructions">
          <summary>同期について</summary>
          <p>自動同期は操作が10秒間止まってから行い、定期確認は2分ごとです。筆記を再開すると同期を延期します。「今すぐ同期」は待たずに開始できます。オフラインでは端末保存を続け、復帰後に再試行します。認証の期限切れ時は再接続が必要です。同時編集や削除との競合では、プレビューと最終更新時刻を見て残す内容を選びます。新しい方が初期選択され、「両方残す」も選べます。同期履歴はデータ保護のため保持します。</p>
        </details>
    </section>
  );
}
