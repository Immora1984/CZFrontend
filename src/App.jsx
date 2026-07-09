import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import FileUpload from './components/FileUpload.jsx';  // ✅ Импорт компонента
import './App.css';

function App() {
    return (
        <div className="App">
            <nav className="navbar navbar-dark bg-dark">
                <div className="container">
                    <span className="navbar-brand mb-0 h1">
                        🔄 CZ - Обработка CIS данных
                    </span>
                </div>
            </nav>

            <div className="container mt-4">
                <FileUpload />
            </div>
        </div>
    );
}

export default App;