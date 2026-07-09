import React from 'react';
import './ProgressIndicator.css';

const ProgressIndicator = ({ progress, onDownload, onClose }) => {
    if (!progress) return null;

    const { status, currentBatch, totalBatches, errorDetails, taskId } = progress;
    const total = totalBatches || 1;
    const current = currentBatch || 0;
    const percent = Math.min(Math.round((current / total) * 100), 100);
    const isSuccess = status === 'SUCCESS';
    const isError = status === 'ERROR';
    const isProcessing = status === 'PROCESS';

    return (
        <div className={`progress-indicator ${isSuccess ? 'success' : isError ? 'error' : 'processing'}`}>
            <div className="progress-content">
                <div className="progress-status">
                    {isSuccess && '✅ Готово'}
                    {isError && '❌ Ошибка'}
                    {isProcessing && '⏳ Обработка...'}
                </div>
                {totalBatches > 0 && (
                    <div className="progress-batches">
                        Батч {current} из {total}
                    </div>
                )}
                <div className="progress-bar-track">
                    <div
                        className="progress-bar-fill"
                        style={{ width: `${percent}%` }}
                    />
                </div>
                <div className="progress-percent">{percent}%</div>
            </div>
            {isSuccess && (
                <button className="btn-download-small" onClick={onDownload}>
                    📥 Скачать
                </button>
            )}
            {isError && (
                <div className="progress-error-detail">{errorDetails || 'Ошибка'}</div>
            )}
            <button className="btn-close-progress" onClick={onClose}>×</button>
        </div>
    );
};

export default ProgressIndicator;