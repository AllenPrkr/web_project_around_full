import { model, Schema } from "mongoose";

export const URL_PATTERN =
  /^https?:\/\/(?:www\.)?[\w-]+(?:\.[\w-]+)+(?:\/[\w._~:/?%#[\]@!$&'()*+,;=-]*)?$/;

const userSchema = new Schema({
  name: {
    type: String,
    required: true,
    minlength: 2,
    maxlength: 30,
  },
  about: {
    type: String,
    required: true,
    minlength: 2,
    maxlength: 30,
  },
  avatar: {
    type: String,
    required: true,
    validate: {
      validator: (value: string) => URL_PATTERN.test(value),
      message: "El avatar debe ser una URL válida",
    },
  },
});

const User = model("User", userSchema);

export default User;
