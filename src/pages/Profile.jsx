
import { useRef, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Profile.css";

const SIGNATURE_TEMPLATES = [
  {
    id: "t1",
    name: "Шаблон 1",
    paths: [
      "M14 56 C 26 28, 48 26, 58 48 C 66 66, 42 72, 46 52 C 50 34, 74 30, 84 52 C 92 68, 118 68, 128 50 C 138 34, 164 40, 176 56 C 186 70, 202 62, 206 46",
    ],
  },
  {
    id: "t2",
    name: "Шаблон 2",
    paths: [
      "M20 52 C 30 20, 54 16, 64 42 C 72 62, 48 70, 52 48 C 56 32, 80 28, 90 50 C 98 68, 122 68, 132 48",
      "M20 76 C 72 86, 140 86, 202 70",
    ],
  },
  {
    id: "t3",
    name: "Шаблон 3",
    paths: [
      "M14 52 C 24 30, 42 28, 50 46 C 56 62, 40 66, 44 48 C 48 34, 66 30, 74 48",
      "M86 48 C 96 28, 114 26, 124 46 C 132 62, 114 66, 118 48 C 122 34, 142 32, 152 50 C 160 64, 184 62, 194 46",
    ],
  },
  {
    id: "t4",
    name: "Шаблон 4",
    paths: [
      "M16 58 C 26 18, 40 20, 44 46 C 48 70, 30 74, 34 52 C 38 32, 58 26, 66 50 C 72 68, 92 68, 100 48 C 108 30, 128 34, 138 54 C 146 70, 168 66, 178 48",
    ],
  },
  {
    id: "t5",
    name: "Шаблон 5",
    paths: [
      "M10 68 C 32 30, 62 20, 82 46 C 98 66, 122 68, 140 48 C 158 28, 184 36, 204 54",
      "M40 78 C 90 86, 140 86, 190 74",
    ],
  },
];

function SignaturePad({ signature, onSave }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);

  const drawingRef = useRef(false);
  const pointsRef = useRef([]);

  const [hasInk, setHasInk] = useState(false);
  const [mode, setMode] = useState(() => (signature ? "preview" : "draw"));

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;

    if (!canvas || !wrap) return;

    const rect = wrap.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    const width = Math.max(rect.width, 1);
    const height = Math.max(rect.height, 1);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const ctx = canvas.getContext("2d");

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(dpr, dpr);

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#000000";
    ctx.fillStyle = "#000000";
  }, []);

  useEffect(() => {
    setupCanvas();
    window.addEventListener("resize", setupCanvas);
    return () => window.removeEventListener("resize", setupCanvas);
  }, [setupCanvas]);

  useEffect(() => {
    if (mode === "draw") {
      setupCanvas();
    }
  }, [mode, setupCanvas]);

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e) => {
    // Рисуем только левой кнопкой мыши (у пера/пальца button === 0)
    if (e.button !== undefined && e.button !== 0) return;

    e.preventDefault();

    const canvas = canvasRef.current;

    if (canvas.setPointerCapture) {
      canvas.setPointerCapture(e.pointerId);
    }

    drawingRef.current = true;
    setHasInk(true);

    const p = getPos(e);
    pointsRef.current = [p];

    const ctx = canvas.getContext("2d");

    // Точка на месте касания, чтобы одиночный тап тоже оставлял след
    ctx.beginPath();
    ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current) return;

    e.preventDefault();

    const ctx = canvasRef.current.getContext("2d");

    const p = getPos(e);
    const pts = pointsRef.current;

    pts.push(p);

    if (pts.length < 3) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.stroke();
      return;
    }

    const prevMid = {
      x: (pts[pts.length - 3].x + pts[pts.length - 2].x) / 2,
      y: (pts[pts.length - 3].y + pts[pts.length - 2].y) / 2,
    };
    const mid = {
      x: (pts[pts.length - 2].x + pts[pts.length - 1].x) / 2,
      y: (pts[pts.length - 2].y + pts[pts.length - 1].y) / 2,
    };

    // Плавная кривая через квадратичную кривую Безье
    ctx.beginPath();
    ctx.moveTo(prevMid.x, prevMid.y);
    ctx.quadraticCurveTo(
      pts[pts.length - 2].x,
      pts[pts.length - 2].y,
      mid.x,
      mid.y
    );
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;

    const ctx = canvasRef.current.getContext("2d");
    const pts = pointsRef.current;

    // Доводим линию до последней точки
    if (pts.length > 1) {
      const lastMid = {
        x: (pts[pts.length - 2].x + pts[pts.length - 1].x) / 2,
        y: (pts[pts.length - 2].y + pts[pts.length - 1].y) / 2,
      };

      ctx.beginPath();
      ctx.moveTo(lastMid.x, lastMid.y);
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.stroke();
    }

    drawingRef.current = false;
    pointsRef.current = [];
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();

    pointsRef.current = [];
    setHasInk(false);
  };

  const handleSave = () => {
    if (!hasInk) return;

    const dataUrl = canvasRef.current.toDataURL("image/png");
    onSave(dataUrl);

    clearCanvas();
    setMode("preview");
  };

  const handleRedraw = () => {
    clearCanvas();
    setMode("draw");
  };

  const applyTemplate = (template) => {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 90">' +
      template.paths
        .map(
          (d) =>
            `<path d="${d}" fill="none" stroke="#000000" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`
        )
        .join("") +
      "</svg>";

    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const width = 660;
      const height = 270;

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      URL.revokeObjectURL(url);

      onSave(canvas.toDataURL("image/png"));
      setMode("preview");
    };

    img.onerror = () => URL.revokeObjectURL(url);

    img.src = url;
  };

  return (
    <div className="profile-signature">
      <div
        className="profile-signature-pad"
        ref={wrapRef}
        style={{ display: mode === "draw" ? "block" : "none" }}
      >
        {!hasInk && <span className="profile-signature-hint">Подпишите здесь</span>}

        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>

      {mode === "draw" ? (
        <div className="profile-signature-actions">
          <button
            type="button"
            className="profile-signature-btn profile-signature-clear"
            onClick={clearCanvas}
            disabled={!hasInk}
          >
            Очистить
          </button>

          <button
            type="button"
            className="profile-signature-btn profile-signature-save"
            onClick={handleSave}
            disabled={!hasInk}
          >
            Сохранить подпись
          </button>
        </div>
      ) : (
        <div className="profile-signature-preview">
          {signature && (
            <img src={signature} alt="Предпросмотр подписи" draggable={false} />
          )}

          <p>Подпись сохранена</p>

          <button
            type="button"
            className="profile-signature-btn profile-signature-redraw"
            onClick={handleRedraw}
          >
            Перерисовать
          </button>
        </div>
      )}

      <div className="profile-signature-templates">
        <span className="profile-signature-templates-label">
          Или выберите шаблон
        </span>

        <div className="profile-signature-templates-list">
          {SIGNATURE_TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              className="profile-signature-template"
              onClick={() => applyTemplate(template)}
              aria-label={template.name}
            >
              <svg viewBox="0 0 220 90" preserveAspectRatio="xMidYMid meet">
                {template.paths.map((d, i) => (
                  <path
                    key={i}
                    d={d}
                    fill="none"
                    stroke="#000000"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Profile({ user, setUser }) {
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setUser((prevUser) => ({
      ...prevUser,
      [name]: value,
    }));
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;

    if (!value) {
      setUser((prevUser) => ({
        ...prevUser,
        [name]: "",
      }));
      return;
    }

    const [year, month, day] = value.split("-");

    setUser((prevUser) => ({
      ...prevUser,
      [name]: `${day}.${month}.${year}`,
    }));
  };

  const dateToInput = (value) => {
    if (!value) return "";

    if (value.includes(".")) {
      const [day, month, year] = value.split(".");
      return `${year}-${month}-${day}`;
    }

    return value;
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

  const handleSignatureSave = (dataUrl) => {
    setUser((prevUser) => ({
      ...prevUser,
      signature: dataUrl,
    }));
  };

  const renderField = (name, label, placeholder, type = "text") => (
    <div className="profile-field" key={name}>
      <label htmlFor={`profile-${name}`}>{label}</label>

      {type === "date" ? (
        <div className="profile-date-wrapper">
          <input
            id={`profile-${name}`}
            type="date"
            name={name}
            value={dateToInput(user[name] || "")}
            onChange={handleDateChange}
          />
          <span className="profile-date-display">
            {user[name] || placeholder}
          </span>
        </div>
      ) : (
        <input
          id={`profile-${name}`}
          type={type}
          name={name}
          value={user[name] || ""}
          onChange={handleChange}
          placeholder={placeholder}
        />
      )}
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

          <p>
            {user.photo ? "Изменить фотографию" : "Добавить фотографию"}
          </p>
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

        <h2>Подпись</h2>

        <SignaturePad
          signature={user.signature}
          onSave={handleSignatureSave}
        />
      </div>
    </div>
  );
}

export default Profile;
