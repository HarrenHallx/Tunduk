import { useState } from 'react'
import './login.css'
import { useNavigate } from 'react-router-dom';

function Login() {
  const [pin, setPin] = useState("")
  const navigate = useNavigate()

  function handleNumber(num) {
  if (pin.length < 4) {
    const newPin = pin + num;
    setPin(newPin);

    if (newPin.length === 4) {
      navigate('/home');
    }
  }
}

  function handleDelete() {
    setPin(pin.slice(0, -1))
  }

  return (
    <div className="Background">
      <main className="login-screen">

        {/* Верхняя часть */}
        <header className="login-header">
          <div className="pin-wrapper">
            <p>Введите PIN-код</p>

            {/* Индикатор введённых цифр */}
            <div className="pin-container">
              {[1, 2, 3, 4].map((num) => (
                <span
                  key={num}
                  className={`pin-circle ${pin.length >= num ? "filled" : ""}`}
                ></span>
              ))}
            </div>
          </div>
        </header>

        {/* Цифровая клавиатура */}
        <div className="keypad">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button key={num} onClick={() => handleNumber(num.toString())}>
              {num}
            </button>
          ))}

          <button className="empty">
            <img src="/fingerprint.svg" alt="отпечаток пальца" className="icon" />
          </button>

          <button onClick={() => handleNumber("0")}>0</button>

          <button onClick={handleDelete}>
            <img src="/backSpace.svg" alt="стереть" className="icon" />
          </button>
        </div>

        {/* Нижняя часть */}
        <footer className="login-footer">
          <button className="forgot-password">Забыли PIN-код?</button>
          <button className="forgot-pin">Восстановить доступ</button>
        </footer>

      </main>
    </div>
  )
}

export default Login