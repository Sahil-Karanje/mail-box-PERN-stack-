import { Model } from "sequelize";

class Mail extends Model {
  static initModel(sequelize, DataTypes) {
    return Mail.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        sender_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: "users",
            key: "id",
          },
        },
        receiver_email: {
          type: DataTypes.STRING,
          allowNull: false,
          validate: {
            isEmail: true,
          },
        },
        subject: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        body: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        attachments: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          defaultValue: [],
        },
        is_forwarded: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
        },
        forwarded_from: {
          type: DataTypes.STRING,
          allowNull: true,
          validate: {
            isEmail: true,
          },
        },
        is_starred: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
        },
        is_draft: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
        },
        is_deleted: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
        },
        status: {
          type: DataTypes.ENUM("sent", "draft", "scheduled"),
          defaultValue: "sent",
        },
        sent_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
      },
      {
        sequelize,
        modelName: "Mail",
        tableName: "mails",
        timestamps: true,
      }
    );
  }

  static associate(models) {
    this.belongsTo(models.User, {
      foreignKey: "sender_id",
      as: "sender",
    });
  }
}

export default Mail;
