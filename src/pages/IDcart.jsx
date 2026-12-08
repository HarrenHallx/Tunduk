
import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/IDcard.css';

const SLIDES_COUNT = 2;
const SWIPE_THRESHOLD = 50;
const BACK_SCALE = 0.9;
const EXIT_MS = 350;

function CardTemplate() {
  return (
    <>
      <div className="IDcard-header-info1">
        <p>Идентификационная карта</p>
        <p>Идентификациялык карта</p>
        <p>Identity Card</p>
      </div>

      <div className="IDcard-header-info2">
        <p>Кыргыз Республикасы</p>
        <p>Кыргызcкая Республика</p>
        <p>The Kyrgyz Republic</p>
      </div>

      <div className="logo-wrapper">
        <img src="/LOGO2.png" alt="Logo" className="logo-image" draggable={false} />
      </div>

      <div className="logo-wrapper2">
        <img src="/LOGO4.svg" alt="Logo" className="logo-svg" draggable={false} />
      </div>

      <img src="/IDbackground.png" alt="ID Card" className="IDcard-image" draggable={false} />
    </>
  );
}

function IDcard({ user = {} }) {
  const navigate = useNavigate();

  const [front, setFront] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exitDir, setExitDir] = useState(0);
  const [width, setWidth] = useState(1);

  const startX = useRef(0);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetDragging, setSheetDragging] = useState(false);
  const [sheetY, setSheetY] = useState(0);

  const sheetStartY = useRef(0);
  const sheetStartTranslate = useRef(0);
  const sheetCurrentY = useRef(0);
  const sheetMoved = useRef(false);

  // Форматирование дат: YYYY-MM-DD -> DD.MM.YYYY
  function formatDate(date) {
    if (!date) return '';

    if (date.includes('.')) return date;

    if (date.includes('-')) {
      return date.split('-').reverse().join('.');
    }

    return date;
  }

  function getSheetValues() {
    const height = window.innerHeight * 0.55;

    return {
      height,
      closedY: height - 150,
    };
  }

  useEffect(() => {
    function updateSheet() {
      const { closedY } = getSheetValues();
      const nextY = sheetOpen ? 0 : closedY;

      setSheetY(nextY);
      sheetCurrentY.current = nextY;
    }

    updateSheet();
    window.addEventListener('resize', updateSheet);

    return () => window.removeEventListener('resize', updateSheet);
  }, [sheetOpen]);

  function closeSheet() {
    const { closedY } = getSheetValues();

    setSheetOpen(false);
    setSheetY(closedY);
    sheetCurrentY.current = closedY;
  }

  function handleSheetPointerDown(e) {
    if (e.target.closest('button')) return;

    const { closedY } = getSheetValues();

    sheetStartY.current = e.clientY;
    sheetStartTranslate.current = sheetOpen ? 0 : closedY;
    sheetCurrentY.current = sheetStartTranslate.current;
    sheetMoved.current = false;

    setSheetDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handleSheetPointerMove(e) {
    if (!sheetDragging) return;

    const { closedY } = getSheetValues();
    const delta = e.clientY - sheetStartY.current;

    if (Math.abs(delta) > 5) {
      sheetMoved.current = true;
    }

    const nextY = Math.max(
      0,
      Math.min(closedY, sheetStartTranslate.current + delta)
    );

    sheetCurrentY.current = nextY;
    setSheetY(nextY);
  }

  function handleSheetPointerUp() {
    if (!sheetDragging) return;

    setSheetDragging(false);

    const { closedY } = getSheetValues();

    const shouldOpen = sheetMoved.current
      ? sheetCurrentY.current < closedY / 2
      : !sheetOpen;

    const nextY = shouldOpen ? 0 : closedY;

    setSheetOpen(shouldOpen);
    setSheetY(nextY);
    sheetCurrentY.current = nextY;
  }

  function handlePointerDown(e) {
    if (exitDir) return;

    startX.current = e.clientX;
    setWidth(e.currentTarget.offsetWidth || 1);
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e) {
    if (!dragging) return;
    setDragX(e.clientX - startX.current);
  }

  function handlePointerUp() {
    if (!dragging) return;

    setDragging(false);

    if (Math.abs(dragX) > SWIPE_THRESHOLD) {
      setExitDir(dragX < 0 ? -1 : 1);

      setTimeout(() => {
        setFront((f) => (f + 1) % SLIDES_COUNT);
        setExitDir(0);
        setDragX(0);
      }, EXIT_MS);
    } else {
      setDragX(0);
    }
  }

  const progress = Math.min(Math.abs(dragX) / width, 1);
  const anim = `transform ${EXIT_MS}ms cubic-bezier(0.22, 0.61, 0.36, 1)`;

  function slideStyle(i) {
    if (i === front) {
      return {
        zIndex: 2,
        transform: exitDir
          ? `translateX(${exitDir * 120}%)`
          : `translateX(${dragX}px)`,
        transition: dragging ? 'none' : anim,
      };
    }

    const scale = exitDir ? 1 : BACK_SCALE + (1 - BACK_SCALE) * progress;

    return {
      zIndex: 1,
      transform: `translateY(30px) scale(${scale})`,
      transition: dragging ? 'none' : anim,
    };
  }

  return (
    <div className="IDcard">
      <div>
        <div className="IDcard-header">
          <button
            type="button"
            className="IDcard-back"
            onClick={() => navigate('/home')}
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

          <h2>Идентификационная карта</h2>
        </div>

        <div className="IDcard-content">
          <div
            className="IDcard-wrapper IDcard-swipe"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <div className="IDcard-track">
              <div className="IDcard-slide" style={slideStyle(0)}>
                <CardTemplate />

                <div className="IDcard-wrapper-info">
                  <div className="IDcard-photo-info">
                    <img
                      src={user.photo || "/Akbar.png"}
                      alt="ID Photo"
                      className="IDcard-photo"
                      draggable={false}
                    />

                    <span className="IDcard-photo-caption">
                      Колу / Подпись <br /> / Signature
                    </span>

                    {user.signature && (
                      <img
                        src={user.signature}
                        alt="Signature"
                        className="IDcard-signature"
                        draggable={false}
                      />
                    )}
                  </div>

                  <div className="IDcard-info-left">
                    <span className="IDcard-label">Аты / Имя / Name</span>
                    <span className="IDcard-data-value">{user.name || ''}</span>

                    <span className="IDcard-label">Фамилиясы / Фамилия / Surname</span>
                    <span className="IDcard-data-value">{user.surname || ''}</span>

                    <span className="IDcard-label">Атасынын аты / Отчество / Middle Name</span>
                    <span className="IDcard-data-value">{user.middleName || ''}</span>

                    <span className="IDcard-label">Жынысы / Пол / Sex</span>
                    <span className="IDcard-data-value">{user.sex || ''}</span>

                    <span className="IDcard-label">Жарандыгы / Гражданство / Citizenship</span>
                    <span className="IDcard-data-value">{user.citizenship || ''}</span>

                    <span className="IDcard-label">Улуту / Национальность / Ethnicity</span>
                    <span className="IDcard-data-value">{user.ethnicity || ''}</span>

                    <span className="IDcard-label">
                      Туулган күнү / Дата рождения <br /> / Date of Birth
                    </span>
                    <span className="IDcard-data-value">
                      {formatDate(user.birthDate)}
                    </span>
                  </div>
                </div>

                <span className="IDcard-page">1</span>
              </div>

              <div className="IDcard-slide" style={slideStyle(1)}>
                <CardTemplate />

                <div className="IDcard-back-info">
                  <div className="IDcard-field">
                    <span className="IDcard-field-label">
                      Берген мекеме / Орган выдачи <br /> / Authority
                    </span>
                    <span className="IDcard-field-value">{user.authority || ''}</span>
                  </div>

                  <div className="IDcard-field">
                    <span className="IDcard-field-label">
                      Берилген күнү / Дата выдачи <br /> / Date of issue
                    </span>
                    <span className="IDcard-data-value">
                      {formatDate(user.issueDate)}
                    </span>
                  </div>

                  <div className="IDcard-field">
                    <span className="IDcard-field-label">
                      Жеке номуру / Персональный номер <br /> / Personal number
                    </span>
                    <span className="IDcard-field-value">{user.personalNumber || ''}</span>
                  </div>

                  <div className="IDcard-field">
                    <span className="IDcard-field-label">
                      Документтин № / № Документа <br /> / Document №
                    </span>
                    <span className="IDcard-field-value">{user.documentNumber || ''}</span>
                  </div>

                  <div className="IDcard-field">
                    <span className="IDcard-field-label">
                      Колдонуу мөөнөтү / Срок действия <br /> / Date of expiry
                    </span>
                    <span className="IDcard-field-value">
                      {formatDate(user.expiryDate)}
                    </span>
                  </div>

                  <div className="IDcard-field">
                    <span className="IDcard-field-label">
                      Катталган жери / Адрес прописки <br /> / Address
                    </span>
                    <span className="IDcard-field-value">{user.address || ''}</span>
                  </div>
                </div>

                <span className="IDcard-page">2</span>
              </div>
            </div>

            <div className="IDcard-dots" aria-hidden="true">
              {Array.from({ length: SLIDES_COUNT }, (_, i) => (
                <span
                  key={i}
                  className={`IDcard-dot ${i === front ? 'active' : ''}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {sheetOpen && (
        <div className="IDcard-qr-overlay" onClick={closeSheet} />
      )}

      <div
        className={`IDcard-qr-sheet ${sheetOpen ? 'open' : ''} ${sheetDragging ? 'dragging' : ''}`}
        style={{ transform: `translateY(${sheetY}px)` }}
        onPointerDown={handleSheetPointerDown}
        onPointerMove={handleSheetPointerMove}
        onPointerUp={handleSheetPointerUp}
        onPointerCancel={handleSheetPointerUp}
      >
        <div className="IDcard-qr-sheet-top">
          <div className="IDcard-qr-bubble">
            <div className="IDcard-qr-bubble-inner">
              <img src="/QR1.svg" alt="QR" draggable={false} />
            </div>
          </div>

          <span className="IDcard-qr-hint">
            Потяните для просмотра QR кода
          </span>

          <div className="IDcard-qr-handle" />
        </div>

        <div className="IDcard-qr-sheet-content">
          <h3>QR-код документа</h3>

          <div className="IDcard-qr-placeholder">
            <img src="/QR2.svg" alt="QR-код документа" draggable={false} />
          </div>

          <p>QR-код для идентификации документа</p>
        </div>
      </div>
    </div>
  );
}

export default IDcard;
