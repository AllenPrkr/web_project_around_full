import { model, Schema } from "mongoose";

export const URL_PATTERN =
  /^https?:\/\/(?:www\.)?[\w-]+(?:\.[\w-]+)+(?:\/[\w._~:/?%#[\]@!$&'()*+,;=-]*)?$/;

export interface UserDocument {
  email: string;
  password: string;
  name: string;
  about: string;
  avatar: string;
}

const userSchema = new Schema<UserDocument>({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
    minlength: 2,
    maxlength: 30,
    default: "Jacques Cousteau",
  },
  about: {
    type: String,
    required: true,
    minlength: 2,
    maxlength: 30,
    default: "Explorador",
  },
  avatar: {
    type: String,
    required: true,
    default:
      "https://practicum-content.s3.us-west-1.amazonaws.com/content/web_code/around_us/avatar.jpg",
    validate: {
      validator: (value: string) => URL_PATTERN.test(value),
      message: "El avatar debe ser una URL válida",
    },
  },
});

const User = model<UserDocument>("User", userSchema);

export default User;
