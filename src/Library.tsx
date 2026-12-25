import {Glass, Menu, Select, SidebarTrigger, Toolbar, ToolbarTitle} from "./PadUI";
import {LabeledButton as Button, TextInput} from "./GlassControls";
import {ErrorBanner} from "./ErrorBanner";
import {HStack} from "@astryxdesign/core/HStack";
import {FolderMenu} from "./FolderMenu";
import { ChevronRight as PathChevron } from "lucide-react";
import { useState } from "react";
import {
  BookOpen,
  Folder,
  Search,
  Plus,
  FileUp, FileText, Settings,
  PanelLeft,
} from "lucide-react";
import {LibraryNoteMenu} from "./LibraryNoteMenu";
import { NoteCover } from "./NoteCover";
import {formatUpdated} from "./formatTime";
import { displayPath } from "./Breadcrumb";
import type { Note } from "./model";
import { folderName, parentFolder, isWithin } from "./folders";
type Props = {
  dark: boolean;
  onCover: (note:Note,file?:File)=>void;
  onRenameFolder:(from:string,to:string)=>void; onDeleteFolder:(folder:string)=>void;
  onSettings: () => void;
  notes: Note[];
  folders: string[];
  folder: string;
  ready: boolean;
  onFolder: (f: string) => void;
  onOpen: (n: Note) => void;
  onRename: (n: Note) => void;
  onDelete: (n: Note) => void;
  onMove: (n: Note, folder: string) => void;
  onNew: () => void;
  onImport: () => void;
  onImportNote:()=>void;
  error: string;
  onDismiss: () => void;
  onRetry?: () => void;
};
export function Library({
  dark, onCover,onRenameFolder,onDeleteFolder,
  onSettings,
  notes,
  folders,
  folder,
  ready,
  onFolder,
  onOpen,
  onRename,
  onDelete,
  onMove,
  onNew,
  onImport,
  onImportNote,
  error,
  onDismiss,
  onRetry,
}: Props) {
  const [query, setQuery] = useState(""),
    [sort, setSort] = useState("updated");
  const visible = notes
    .filter(
      (n) =>
        (folder === "*" ||
          (n.folder || "") === folder ||
          (!!query && !!n.folder && !!folder && isWithin(n.folder, folder))) &&
        (!query ||
          n.title.toLocaleLowerCase().includes(query.toLocaleLowerCase())),
    )
    .sort((a, b) =>
      sort === "title"
        ? a.title.localeCompare(b.title, "ja")
        : b.updated - a.updated,
    );
  const children = folders.filter(
    (f) => parentFolder(f) === (folder === "*" ? "" : folder) && folder !== "",
  );
  return (
    <section className="library-page">
      <Toolbar className="library-toolbar" aria-label="ライブラリの操作" items={[
        <SidebarTrigger key="folders" aria-label="フォルダー一覧を切り替え" title="フォルダー一覧を切り替え" icon={<PanelLeft/>}/>,
        <ToolbarTitle key="title" title={<h1>ライブラリ</h1>}/>,
        "spacer",
        <HStack key="actions" className="library-actions" gap={2}>
          <Button label="設定" icon={<Settings/>} isIconOnly title="設定" onClick={onSettings}/>
          <Menu title="取り込み" aria-label="取り込み" icon={<FileUp/>} items={[
            {label:"ノート取り込み",icon:<BookOpen/>,disabled:!ready,onSelect:onImportNote},
            {label:"PDF取り込み",icon:<FileText/>,disabled:!ready,onSelect:onImport},
          ]}/>
          <Button label="新しいノート" variant="primary" icon={<Plus/>} isDisabled={!ready} onClick={onNew}/>
        </HStack>,
      ]}/>
      {error&&<ErrorBanner message={error} onDismiss={onDismiss} onRetry={onRetry}/>}
      {folder!=="*" && <div className="library-breadcrumb">
        <button data-library-target="*" onClick={() => onFolder("*")}>すべてのノート</button>
        {folder === "" ? (
          <>
            <PathChevron className="path-separator" size={13} aria-hidden="true"/>
            <span data-library-target="">未分類</span>
          </>
        ) : (
          folder.split("/").map((part, i) => (
            <span key={i}>
              <PathChevron className="path-separator" size={13} aria-hidden="true"/>
              <button
                data-library-target={folder.split("/").slice(0,i+1).join("/")}
                onClick={() =>
                  onFolder(
                    folder
                      .split("/")
                      .slice(0, i + 1)
                      .join("/"),
                  )
                }
              >
                {part}
              </button>
            </span>
          ))
        )}
      </div>}
      <div className="library-tools">
        <TextInput label="ノートを検索" isLabelHidden type="search" placeholder="ノート名で検索" startIcon={<Search size={17}/>} value={query} onChange={setQuery} hasClear containerClassName="library-search"/>
        <Select aria-label="ノートの並べ替え" value={sort} onValueChange={setSort} items={[{value:"updated",label:"更新が新しい順"},{value:"title",label:"名前順"}]} className="library-sort"/>

      </div>
      <div className="library-content">
        {!query && children.length > 0 && (
          <>
            <h2>フォルダー</h2>
            <div className="folder-cards">
              {children.map((f) => (
                <HStack key={f} className="folder-card" vAlign="center" gap={2} data-library-target={f}><Glass className="glass-panel-surface" aria-hidden="true"/><button className="folder-open" draggable data-library-kind="folder" data-library-id={f} data-library-label={folderName(f)}
                  data-library-target={f} onClick={() => onFolder(f)}>
                  <Folder className="folder-glyph" aria-hidden="true" />
                  <span>
                    {folderName(f)}
                    <small>
                      {
                        notes.filter((n) => n.folder && isWithin(n.folder, f))
                          .length
                      }{" "}
                      ノート ·{" "}
                      {
                        folders.filter((child) => parentFolder(child) === f)
                          .length
                      }{" "}
                      フォルダー
                    </small>
                  </span>
                </button><FolderMenu folder={f} folders={folders} onRename={onRenameFolder} onDelete={onDeleteFolder}/></HStack>
              ))}
            </div>
          </>
        )}
        <h2>
          {folder === "*"
            ? "すべてのノート"
            : folder === ""
              ? "未分類のノート"
              : folderName(folder) + " のノート"}
          <span>{visible.length}</span>
        </h2>
        <div className="note-grid">
          {visible.map((n) => (
            <Glass className="note-card" key={n.id} role="article">
              <button className="note-open" draggable data-library-kind="note" data-library-id={n.id}
                data-library-label={n.title} onClick={() => onOpen(n)}>
                <div className={"note-cover " + (n.pdf ? "pdf" : "")}>
                  <NoteCover note={n} dark={dark}/>
                </div>
                <div>
                  <h3>{n.title}</h3>
                  <p>
                    {n.pages.length} ページ <span>·</span>{" "}
                    <time title="最終更新" dateTime={Number.isFinite(new Date(n.updated).getTime())?new Date(n.updated).toISOString():undefined}>{formatUpdated(n.updated)}</time>
                  </p>
                  {n.folder && folder!==n.folder && <small>{displayPath(n.folder)}</small>}
                </div>
              </button>
              <LibraryNoteMenu note={n} folders={folders} onRename={()=>onRename(n)} onDelete={()=>onDelete(n)}
                onCover={file=>onCover(n,file)} onMove={target=>onMove(n,target)}/>
            </Glass>
          ))}
        </div>
        {ready && !visible.length && (
          <div className="library-empty">
            <BookOpen size={37} />
            <h3>
              {query
                ? "一致するノートがありません"
                : "この場所にはまだノートがありません"}
            </h3>
            <p>
              {query
                ? "別の名前で検索してください。"
                : "新しいノートを作成するか、PDFを取り込んでください。"}
            </p>
          </div>
        )}
        {!ready && <div className="library-empty">ノートを読み込み中…</div>}

      </div>
    </section>
  );
}
