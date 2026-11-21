import { openFolder } from "../openFolder.js";
export const POST = (req, res) => openFolder(req.body?.folderPath, res);
