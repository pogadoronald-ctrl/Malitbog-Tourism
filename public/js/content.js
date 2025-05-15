document.addEventListener('DOMContentLoaded', () => {
    const categoryButtons = document.querySelectorAll('.category-btn');
    const categoryContent = document.querySelector('.category-content');
    if (!categoryContent) return;
    const categoryTitle = categoryContent.querySelector('.category-title');

    const addBtn = categoryContent.querySelector('.add-btn');
    const formPopup = categoryContent.querySelector('.add-form-popup');
    const form = categoryContent.querySelector('#user-form');
    const cancelBtn = form?.querySelector('.btn-cancel');
    const mapContainer = categoryContent.querySelector('#map');
    const title = form?.querySelector('#title');
    const description = form?.querySelector('#description');
    const address = form?.querySelector('#address');
    const bgImage = form?.querySelector('#bg-image');
    const imgAndVids = form?.querySelector('#img-vids');
    const tbody = categoryContent.querySelector('.content-table tbody');

    if (!addBtn || !formPopup || !form || !cancelBtn || !mapContainer || !title || !description || !address || !bgImage || !imgAndVids || !tbody) {
        console.warn("Missing one or more required form elements.");
        return;
    }

    let currentCategory = null;
    let currentContentId = null;
    let map, marker, mapInitialized = false;

    // Show content and load when category is clicked
    categoryButtons.forEach(button => {
        button.addEventListener('click', () => {
            currentCategory = button.getAttribute('data-key'); 
            if (!currentCategory) {
            console.warn('Category key is missing.');
            return;  // Do not proceed if category is invalid
        }   
            const displayTitle = button.getAttribute('data-title');      

            categoryContent.style.display = 'block';
            categoryContent.setAttribute('data-current-category', currentCategory);

            categoryTitle.textContent = displayTitle;                    

            loadContents(encodeURIComponent(currentCategory));           
        });
    });

    // Add popup
    addBtn.addEventListener('click', (e) => {
        e.preventDefault();
        formPopup.style.display = 'flex';
        initMap();
    });

    cancelBtn.addEventListener('click', (e) => {
        e.preventDefault();
        formPopup.style.display = 'none';
        form.reset();
        currentContentId = null;
    });

    // Submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('category', currentCategory); 
        formData.append('title', title.value);
        formData.append('description', description.value);
        formData.append('address', address.value);
        if (bgImage.files[0]) formData.append('bg-image', bgImage.files[0]);
        Array.from(imgAndVids.files).forEach(file => {
            formData.append('img-vids', file);
        });

        const url = currentContentId ? `/api/contents/${currentContentId}` : '/api/contents';
        const method = currentContentId ? 'PUT' : 'POST';

        fetch(url, { method, body: formData })
            .then(res => res.json())
            .then(() => {
                formPopup.style.display = 'none';
                form.reset();
                currentContentId = null;
                loadContents(currentCategory);
            });
    });

    function loadContents(category) {
        fetch(`/api/contents?category=${category}`)
            .then(res => res.json())
            .then(data => {
                tbody.innerHTML = '';
                if (data.length === 0) {
                    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;">No content available for this category.</td></tr>`;
                } else {
                    data.forEach((content, index) => {
                        const row = document.createElement('tr');
                        row.innerHTML = `
                            <td>${index + 1}</td>
                            <td>${content.title}</td>
                            <td>${content.description}</td>
                            <td>${content.bgImage ? `<img src="/uploads/${content.bgImage}" style="max-width: 80px;" />` : 'No image'}</td>
                            <td>${renderMedia(content.imgAndVids)}</td>
                            <td>${content.address}</td>
                            <td>${new Date(content.createdAt).toLocaleDateString()}</td>
                            <td>
                                <button class="btn btn-edit" data-id="${content._id}">Edit</button>
                                <button class="btn btn-delete" data-id="${content._id}">Delete</button>
                            </td>
                        `;
                        tbody.appendChild(row);

                        row.querySelector('.btn-edit').addEventListener('click', () => {
                            title.value = content.title;
                            description.value = content.description;
                            address.value = content.address;
                            currentContentId = content._id;
                            formPopup.style.display = 'flex';
                            initMap();
                        });

                        row.querySelector('.btn-delete').addEventListener('click', () => {
                            deleteContent(content._id);
                        });
                    });
                }
            });
    }

    function deleteContent(id) {
        fetch(`/api/contents/${id}`, { method: 'DELETE' })
            .then(res => res.json())
            .then(() => loadContents(currentCategory));
    }

    function renderMedia(files) {
        if (!files || files.length === 0) return 'No files';
        return files.map(file => {
            const ext = file.split('.').pop().toLowerCase();
            if (['jpg', 'jpeg', 'png'].includes(ext)) {
                return `<img src="/uploads/${file}" style="max-width: 60px;" />`;
            } else if (['mp4', 'webm'].includes(ext)) {
                return `<video src="/uploads/${file}" style="max-width: 80px;" muted></video>`;
            } else {
                return `<span>Unsupported</span>`;
            }
        }).join('');
    }

    function initMap() {
        if (mapInitialized) return;
        map = L.map(mapContainer).setView([8.534167, 124.887546], 14);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);
        marker = L.marker([8.534167, 124.887546], { draggable: true }).addTo(map);
        fetchAddress(8.534167, 124.887546);

        marker.on('dragend', function () {
            const pos = marker.getLatLng();
            fetchAddress(pos.lat, pos.lng);
        });

        map.on('click', function (e) {
            marker.setLatLng([e.latlng.lat, e.latlng.lng]);
            fetchAddress(e.latlng.lat, e.latlng.lng);
        });

        mapInitialized = true;
        setTimeout(() => map.invalidateSize(), 300);
    }

    function fetchAddress(lat, lng) {
        fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`)
            .then(res => res.json())
            .then(data => {
                address.value = data.display_name || "Address not found";
            });
    }
});


