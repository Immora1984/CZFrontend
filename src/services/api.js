// src/services/api.js
const API_BASE_URL = 'http://localhost:8080';

class ApiService {
    async uploadFile(file, columnSelection) {
        return new Promise((resolve, reject) => {
            const formData = new FormData();

            // Принудительно устанавливаем тип файла
            const fileType = file.type || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
            const fileBlob = new Blob([file], { type: fileType });
            const fileWithType = new File([fileBlob], file.name, { type: fileType });

            formData.append('file', fileWithType);
            formData.append('reportType', 'CIS_SEARCH');

            if (columnSelection && columnSelection.selectedColumns) {
                formData.append('columnSelection', JSON.stringify(columnSelection));
            }

            const sessionId = localStorage.getItem('sessionId');

            console.log('📤 Uploading file:', {
                name: file.name,
                size: file.size,
                type: fileType,
                sessionId: sessionId || 'new'
            });

            const xhr = new XMLHttpRequest();
            xhr.open('POST', `${API_BASE_URL}/`);

            // Добавляем заголовки
            if (sessionId) {
                xhr.setRequestHeader('X-Session-ID', sessionId);
            }
            // НЕ ставим Content-Type - браузер сам установит

            xhr.onload = () => {
                if (xhr.status === 200) {
                    try {
                        const data = JSON.parse(xhr.responseText);
                        console.log('📥 Upload response:', data);
                        resolve(data);
                    } catch (e) {
                        reject(new Error('Invalid JSON response'));
                    }
                } else {
                    reject(new Error(`HTTP ${xhr.status}: ${xhr.responseText}`));
                }
            };

            xhr.onerror = () => {
                reject(new Error('Network error'));
            };

            xhr.send(formData);
        });
    }
}

const apiService = new ApiService();
export default apiService;