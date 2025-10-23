import { Model } from "sequelize";

class User extends Model {
  static initModel(sequelize, DataTypes) {
    return User.init( // ✅ return the initialized model
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        Name: { type: DataTypes.STRING, allowNull: false },
        email: { type: DataTypes.STRING, allowNull: false, unique: true },
        password: { type: DataTypes.STRING, allowNull: false },
        phone: { type: DataTypes.STRING },
        role: { type: DataTypes.STRING, allowNull: true },
        profile_pic: {
          type: DataTypes.STRING,
          allowNull: true,
          comment: "Stores the relative path or filename of the uploaded image",
        },
      },
      {
        sequelize,
        modelName: "User",
        tableName: "users",
        timestamps: true,
      }
    );
  }
}

export default User;
