
import { useNavigate } from "react-router-dom";
import "../styles/Profile.css";

function Profile({ user, setUser }) {
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setUser((prevUser) => ({
      ...prevUser,
      [name]: value,
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];

    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxSize = 900;

        let width = img.width;
        let height = img.height;

        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const photo = canvas.toDataURL("image/jpeg", 0.8);

        setUser((prevUser) => ({
          ...prevUser,
          photo,
        }));
      };

      img.src = reader.result;
    };

    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const renderField = (name, label, placeholder, type = "text") => (
    <div className="profile-field" key={name}>
      <label htmlFor={`profile-${name}`}>{label}</label>
      <input
        id={`profile-${name}`}
        type={type}
        name={name}
        value={user[name] || ""}
        onChange={handleChange}
        placeholder={placeholder}
      />
    </div>
  );

  return (
    <div className="profile-page">
      <div className="profile-header">
        <button
          type="button"
          className="profile-back"
          onClick={() => navigate("/home")}
          aria-label="Назад"
        >
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
            <path
              d="M15 4 L7 12 L15 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <h1>Мой профиль</h1>
      </div>

      <div className="profile-form">
        <h2>Фотография</h2>

        <div className="profile-photo">
          <label htmlFor="profile-photo-input">
            {user.photo ? (
              <img src={user.photo} alt="Фото профиля" />
            ) : (
              <span>+</span>
            )}
          </label>

          <input
            id="profile-photo-input"
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
          />

          <p>{user.photo ? "Изменить фотографию" : "Добавить фотографию"}</p>
        </div>

        <h2>Сторона 1</h2>

        {renderField("name", "Имя", "Введите имя")}
        {renderField("surname", "Фамилия", "Введите фамилию")}
        {renderField("middleName", "Отчество", "Введите отчество")}
        {renderField("sex", "Пол", "Введите пол")}
        {renderField("citizenship", "Гражданство", "Введите гражданство")}
        {renderField("ethnicity", "Национальность", "Введите национальность")}
        {renderField("birthDate", "Дата рождения", "Выберите дату", "date")}

        <h2>Сторона 2</h2>

        {renderField("authority", "Орган выдачи", "Введите орган выдачи")}
        {renderField("issueDate", "Дата выдачи", "Выберите дату", "date")}
        {renderField("personalNumber", "Персональный номер", "Введите персональный номер")}
        {renderField("documentNumber", "Номер документа", "Введите номер документа")}
        {renderField("expiryDate", "Срок действия", "Выберите дату", "date")}
        {renderField("address", "Адрес прописки", "Введите адрес прописки")}
      </div>
    </div>
  );
}

export default Profile;
