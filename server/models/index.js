import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import sequelize from "../config/DBconfig.js";
import { DataTypes } from "sequelize";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const models = {};

// Dynamically import all models except index.js
const files = fs
  .readdirSync(__dirname)
  .filter((file) => file !== "index.js" && file.endsWith(".js"));

for (const file of files) {
  const fullPath = path.join(__dirname, file);
  const fileUrl = pathToFileURL(fullPath);
  const { default: modelDef } = await import(fileUrl.href);

  // Initialize model
  const model = modelDef.initModel(sequelize, DataTypes);
  models[model.name] = model;
}

// ✅ Setup associations (if defined in models)
Object.values(models)
  .filter((model) => typeof model.associate === "function")
  .forEach((model) => model.associate(models));

models.sequelize = sequelize;
models.Sequelize = sequelize.constructor;

export default models;
