import path from "node:path";
import { openFolder } from "../openFolder.js";
export const GET = (req, res) =>
    openFolder(path.join(req.app.locals.dataDir, "backup-templates"), res);
