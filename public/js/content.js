window.addEventListener("load", function () {
    document.getElementById("content-form").style.display = "none";
    document.getElementById("confirm-popup").style.display = "none";
    document.getElementById("confirm-delete-popup").style.display = "none";
});

document.addEventListener('DOMContentLoaded', () => {
    const addBtn = document.querySelector('.add-btn');
    const cancelBtn = document.querySelector('.btn-cancel');
    const confirmPopupBtn = document.querySelector('#btn-confirm-popup');
    const form = document.getElementById('content-form');

    let currentContentId = null;

    addBtn.addEventListener('click', (e) => {
        e.preventDefault();
        form.style.display = "flex";
        initMap();
    });

    cancelBtn.addEventListener('click', (e) => {
        e.preventDefault();
        form.style.display = "none";
        form.reset();
    });

    confirmPopupBtn.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById("confirm-popup").style.display = "none";
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;
        const address = document.getElementById('address').value;
        const bgImage = document.getElementById('bg-image').files[0];
        const imgAndVids = document.getElementById('img-vids').files;

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('address', address);
        if (bgImage) formData.append('bg-image', bgImage);
        Array.from(imgAndVids).forEach(file => {
            formData.append('img-vids', file);
        });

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
            currentContentId = null;
            loadContents();
        })
        .catch(error => {
            console.error('Error submitting form:', error);
        });
    });

    const loadContents = () => {
        fetch('/api/contents')
        .then(response => response.json())
        .then(data => {
            const tbody = document.querySelector('.content-table tbody');
            tbody.innerHTML = '';

            if (!Array.isArray(data)) {
                console.error("Expected an array, but got:", data);
                tbody.innerHTML = '<tr><td colspan="8">Failed to load contents</td></tr>';
                return;
            }

            data.forEach((content, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${content.title}</td>
                    <td>${content.description}</td>
                    <td class="bg-image">
                    ${content.bgImage 
                        ? `<a href="/uploads/${content.bgImage}" target="_blank" rel="noopener noreferrer">
                            <img src="/uploads/${content.bgImage}" style="max-width: 100px; max-height: 80px; cursor: pointer;" />
                        </a>` 
                        : 'No image'}
                    </td>
                    <td class="img-vids">
                    ${content.imgAndVids && content.imgAndVids.length > 0
                        ? content.imgAndVids.map(file => {
                            const ext = file.split('.').pop().toLowerCase();
                            if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) {
                            return `<a href="/uploads/${file}" target="_blank" rel="noopener noreferrer">
                                        <img src="/uploads/${file}" style="max-width: 80px; max-height: 60px; margin: 2px; cursor: pointer;" />
                                    </a>`;
                            } else if (['mp4', 'webm'].includes(ext)) {
                            return `<a href="/uploads/${file}" target="_blank" rel="noopener noreferrer">
                                        <video src="/uploads/${file}" style="max-width: 100px; max-height: 80px; margin: 2px; cursor: pointer;" muted></video>
                                    </a>`;
                            } else {
                            return `<span>Unsupported</span>`;
                            }
                        }).join('')
                        : 'No files'}
                    </td>
                    <td>${content.address}</td>
                    <td>${new Date(content.createdAt).toISOString().split('T')[0]}</td>
                    <td>
                        <div class="btn-group">
                            <button class="btn btn-edit" data-id="${content._id}"><i class="bi bi-pencil-square"></i> Edit</button>
                            <button class="btn btn-delete" data-id="${content._id}"><i class="bi bi-trash"></i> Delete</button>
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            });

            document.querySelectorAll('.btn-edit').forEach(button => {
                button.addEventListener('click', (e) => {
                    const contentId = e.currentTarget.getAttribute('data-id');
                    const content = data.find(c => c._id === contentId);
                    if (content) {
                        document.getElementById('title').value = content.title;
                        document.getElementById('description').value = content.description;
                        document.getElementById('address').value = content.address;
                        document.getElementById('bg-image').value = '';
                        document.getElementById('img-vids').value = '';
                        form.style.display = "flex";
                        currentContentId = content._id;
                    }
                });
            });

            document.querySelectorAll('.btn-delete').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = e.currentTarget.getAttribute('data-id');
                    showDeleteConfirmation(id);
                });
            });
        })
        .catch(error => {
            console.error('Error loading content:', error);
        });
    };

    const showDeleteConfirmation = (contentId) => {
        const confirmDeletePopup = document.getElementById("confirm-delete-popup");
        confirmDeletePopup.style.display = "flex";

        const confirmDeleteBtn = document.getElementById("btn-confirm-delete-popup");
        confirmDeleteBtn.onclick = () => {
            deleteContent(contentId);
            confirmDeletePopup.style.display = "none";
        };

        const cancelDeleteBtn = confirmDeletePopup.querySelector('.btn-cancel');
        cancelDeleteBtn.onclick = () => {
            confirmDeletePopup.style.display = "none";
        };
    };

    const deleteContent = (contentId) => {
        fetch(`/api/contents/${contentId}`, { method: 'DELETE' })
        .then(res => {
            if (!res.ok) throw new Error('Delete failed');
            return res.json();
        })
        .then(() => {
            loadContents();
        })
        .catch(err => console.error('Error deleting content:', err));
    };

    loadContents();
});

let map, marker, mapInitialized = false;

function initMap() {
    if (mapInitialized) return;

    const defaultPos = [8.534167, 124.887546];
    map = L.map('map').setView(defaultPos, 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    marker = L.marker(defaultPos, { draggable: true }).addTo(map);
    fetchAddress(defaultPos[0], defaultPos[1]);

    marker.on('dragend', function () {
        const pos = marker.getLatLng();
        fetchAddress(pos.lat, pos.lng);
    });

    
    // Add this to make the map clickable:
    map.on('click', function(e) {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        fetchAddress(lat, lng);
    });

    mapInitialized = true;

    // Ensure map resizes correctly when shown
    setTimeout(() => map.invalidateSize(), 300);
}

function fetchAddress(lat, lng) {
    fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`)
        .then(res => res.json())
        .then(data => {
            document.getElementById("address").value = data.display_name || "Address not found";
        })
        .catch(() => {
            document.getElementById("address").value = "Error fetching address";
        });
}