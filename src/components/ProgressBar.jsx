import React from 'react';
import './ProgressBar.css';

const ProgressBar = ({ progress }) => {
    const getStatusColor = (status) => {
        if (!status) return 'info';
        switch (status) {
            case 'SUCCESS':
            case 'COMPLETED':
                return 'success';
            case 'ERROR':
                return 'danger';
            default:
                return 'info';
        }
    };

    const getStatusText = (status) => {
        if (!status) return '⏳ Обработка...';
        switch (status) {
            case 'SUCCESS':
            case 'COMPLETED':
                return '✅ Завершено';
            case 'ERROR':
                return '❌ Ошибка';
            default:
                return '⏳ Обработка...';
        }
    };

    const getStatusIcon = (status) => {
        if (!status) return '🔄';
        switch (status) {
            case 'SUCCESS':
            case 'COMPLETED':
                return '✅';
            case 'ERROR':
                return '❌';
            default:
                return '🔄';
        }
    };

    const progressValue = progress?.progress || 0;
    const isProcessing = progress?.status === 'PROCESSING' || progress?.status === 'PROCESS';

    return (
        <div className="progress-container">
            <div className="progress-header">
                <div className="progress-title">
                    <span className="progress-icon">{getStatusIcon(progress?.status)}</span>
                    <span className="progress-message">{progress?.message || 'Обработка...'}</span>
                </div>
                <span className="progress-percentage">{progressValue}%</span>
            </div>

            {progress?.totalBatches > 0 && (
                <div className="batch-info">
                    📦 Батч {progress.currentBatch || 0} из {progress.totalBatches}
                </div>
            )}

            <div className="progress-track">
                <div
                    className={`progress-fill ${getStatusColor(progress?.status)} ${isProcessing ? 'animated' : ''}`}
                    style={{ width: `${progressValue}%` }}
                >
                    {progressValue > 10 && `${progressValue}%`}
                </div>
            </div>

            <div className="progress-footer">
                <span className={`status-badge ${getStatusColor(progress?.status)}`}>
                    {getStatusText(progress?.status)}
                </span>
                {progress?.taskId && (
                    <span className="task-id">ID: {progress.taskId.substring(0, 8)}</span>
                )}
            </div>
        </div>
    );
};

export default ProgressBar;