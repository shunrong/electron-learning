import { app, BrowserWindow, ipcMain } from "electron";
import { fileURLToPath } from "node:url";
import path from "node:path";
import Database from "better-sqlite3";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, "..");

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
export const MAIN_DIST = path.join(process.env.APP_ROOT, "dist-electron");
export const RENDERER_DIST = path.join(process.env.APP_ROOT, "dist");

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, "public")
  : RENDERER_DIST;

// 🗄️ 数据库相关
let db: Database.Database;
let win: BrowserWindow | null;

// 初始化数据库
function initDatabase() {
  const userDataPath = app.getPath("userData");
  const dbPath = path.join(userDataPath, "todo-app.db");

  console.log("数据库文件位置:", dbPath);

  db = new Database(dbPath);

  // 创建表结构
  db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      completed BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log("数据库初始化完成");
}

// 🔌 注册数据库API处理器
function setupDatabaseHandlers() {
  // 获取所有todos
  ipcMain.handle("db:getTodos", () => {
    try {
      return db.prepare("SELECT * FROM todos ORDER BY created_at DESC").all();
    } catch (error) {
      console.error("获取todos失败:", error);
      throw error;
    }
  });

  // 添加todo
  ipcMain.handle("db:addTodo", (_event, data) => {
    try {
      const stmt = db.prepare(
        "INSERT INTO todos (text, completed) VALUES (?, ?)"
      );
      const result = stmt.run(data.text, data.completed ? 1 : 0);

      // 返回新创建的todo
      return db
        .prepare("SELECT * FROM todos WHERE id = ?")
        .get(result.lastInsertRowid);
    } catch (error) {
      console.error("添加todo失败:", error);
      throw error;
    }
  });

  // 更新todo
  ipcMain.handle("db:updateTodo", (_event, id, updates) => {
    try {
      const fields = Object.keys(updates)
        .map((key) => `${key} = ?`)
        .join(", ");
      const values = Object.values(updates).map((value) =>
        typeof value === "boolean" ? (value ? 1 : 0) : value
      );

      db.prepare(
        `
        UPDATE todos 
        SET ${fields}, updated_at = CURRENT_TIMESTAMP 
        WHERE id = ?
      `
      ).run(...values, id);

      // 返回更新后的todo
      return db.prepare("SELECT * FROM todos WHERE id = ?").get(id);
    } catch (error) {
      console.error("更新todo失败:", error);
      throw error;
    }
  });

  // 删除todo
  ipcMain.handle("db:deleteTodo", (_event, id) => {
    try {
      db.prepare("DELETE FROM todos WHERE id = ?").run(id);
      return { success: true };
    } catch (error) {
      console.error("删除todo失败:", error);
      throw error;
    }
  });

  // 清除已完成的todos
  ipcMain.handle("db:clearCompleted", () => {
    try {
      const result = db.prepare("DELETE FROM todos WHERE completed = 1").run();
      return { deletedCount: result.changes };
    } catch (error) {
      console.error("清除已完成todos失败:", error);
      throw error;
    }
  });

  // 批量更新
  ipcMain.handle("db:batchUpdate", (_event, operations) => {
    const transaction = db.transaction((ops) => {
      for (const op of ops) {
        switch (op.type) {
          case "add":
            db.prepare("INSERT INTO todos (text, completed) VALUES (?, ?)").run(
              op.data.text,
              0
            );
            break;
          case "update": {
            const fields = Object.keys(op.data)
              .map((key) => `${key} = ?`)
              .join(", ");
            const values = Object.values(op.data).map((value) =>
              typeof value === "boolean" ? (value ? 1 : 0) : value
            );
            db.prepare(`UPDATE todos SET ${fields} WHERE id = ?`).run(
              ...values,
              op.id
            );
            break;
          }
          case "delete":
            db.prepare("DELETE FROM todos WHERE id = ?").run(op.id);
            break;
        }
      }
    });

    try {
      transaction(operations);
      return { success: true };
    } catch (error) {
      console.error("批量更新失败:", error);
      throw error;
    }
  });

  console.log("数据库API处理器注册完成");
}

function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: path.join(__dirname, "preload.mjs"),
    },
  });

  // Test active push message to Renderer-process.
  win.webContents.on("did-finish-load", () => {
    win?.webContents.send("main-process-message", new Date().toLocaleString());
  });

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(RENDERER_DIST, "index.html"));
  }
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
    win = null;
  }
});

app.on("activate", () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.whenReady().then(() => {
  // 🗄️ 初始化数据库
  initDatabase();

  // 🔌 设置API处理器
  setupDatabaseHandlers();

  // 🪟 创建窗口
  createWindow();
});

// 应用退出时关闭数据库连接
app.on("before-quit", () => {
  if (db) {
    db.close();
    console.log("数据库连接已关闭");
  }
});
