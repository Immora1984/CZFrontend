const API_BASE_URL = 'http://localhost:8080';

class ApiService {
    async uploadFile(file, columnSelection) {
        return new Promise((resolve, reject) => {
            const formData = new FormData();

            const fileType = file.type || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
            const fileBlob = new Blob([file], { type: fileType });
            const fileWithType = new File([fileBlob], file.name, { type: fileType });

            formData.append('file', fileWithType);
            formData.append('reportType', 'CIS_INFO');

            const sessionId = localStorage.getItem('sessionId');

            console.log('📤 Uploading file:', {
                name: file.name,
                size: file.size,
                type: fileType,
                sessionId: sessionId || 'new'
            });

            const xhr = new XMLHttpRequest();
            xhr.open('POST', `${API_BASE_URL}/`);

            if (sessionId) {
                xhr.setRequestHeader('X-Session-ID', sessionId);
            }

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

    // ✅ Улучшенное скачивание без перезагрузки страницы
    async downloadFile(taskId) {
        const url = `${API_BASE_URL}/download/${taskId}`;
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            const blob = await response.blob();
            const contentDisposition = response.headers.get('Content-Disposition');
            let filename = 'report.xlsx';
            if (contentDisposition) {
                const match = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
                if (match) {
                    filename = match[1].replace(/['"]/g, '');
                }
            }
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        } catch (error) {
            console.error('Download error:', error);
            // В случае ошибки можно попробовать старый метод
            window.location.href = url;
        }
    }
}

const apiService = new ApiService();
export default apiService;