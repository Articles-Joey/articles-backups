import { transform } from "../crypt.js";
export const POST = (req, res) => transform(req, res, false);
