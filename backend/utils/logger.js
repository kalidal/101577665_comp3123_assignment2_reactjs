const fs = require("fs");
const path = require("path");

const logDirectory = path.join(__dirname, "..", "logs");
fs.mkdirSync(logDirectory, { recursive: true });
const logFile = path.join(logDirectory, "app.log");

function log(level, message, metadata = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...metadata
  };
  const line = JSON.stringify(entry) + "\n";
  fs.appendFile(logFile, line, () => {});
  if (level === "error") console.error(line.trim());
  else console.log(line.trim());
}

module.exports = {
  info: (message, metadata) => log("info", message, metadata),
  warn: (message, metadata) => log("warn", message, metadata),
  error: (message, metadata) => log("error", message, metadata)
};
