document.addEventListener('DOMContentLoaded', () => {
    const addBtn = document.querySelector('.add-btn');
    const cancelBtn = document.querySelector('.btn-cancel');
    const confirmPopupBtn = document.querySelector('#btn-confirm-popup');
    const form = document.getElementById('content-form');

    let currentContentId = null;  // For editing existing content

    addBtn.addEventListener('click', (e) => {
        e.preventDefault();
        form.style.display = "flex";
    });

    cancelBtn.addEventListener('click', (e) => {
        e.preventDefault();
        form.style.display = "none";
    });

    confirmPopupBtn.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById("confirm-popup").style.display = "none";
        form.reset();
    });

    // Handle form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;
        const address = document.getElementById('address').value;
        const bgImage = document.getElementById('bg-image').files[0];
        const imgAndVids = document.getElementById('img&vids').files;

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('address', address);
        if (bgImage) formData.append('bg-image', bgImage);
        if (imgAndVids.length > 0) {
            Array.from(imgAndVids).forEach(file => {
                formData.append('img&vids', file);
            });
        }

        // Use PUT if editing an existing content, POST if creating new content
        const url = currentContentId ? `/api/contents/${currentContentId}` : '/api/contents';
        const method = currentContentId ? 'PUT' : 'POST';

        fetch(url, {
            method: method,
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            console.log('Form submitted successfully:', data);
            form.style.display = "none"; 
            document.getElementById("confirm-popup").style.display = "flex"; 
            form.reset(); 
            currentContentId = null;  // Reset ID after submission
        })
        .catch(error => {
            console.error('Error submitting form:', error);
        });
    });
});
