import React from 'react';

const DownloadButton = ({ result }) => {
    const handleDownload = async () => {
        if (result.taskId) {
            // Используем REST для скачивания
            window.location.href = `http://localhost:8080/download/${result.taskId}`;
        }
    };

    return (
        <div className="mt-3">
            <button
                className="btn btn-success"
                onClick={handleDownload}
                disabled={!result.taskId}
            >
                📥 Скачать результат
            </button>
        </div>
    );
};

export default DownloadButton;