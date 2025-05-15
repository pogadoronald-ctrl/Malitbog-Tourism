// Hide Popups
window.addEventListener("load", function () {
    document.getElementById("add-form").style.display = "none";
    document.getElementById("confirm-popup").style.display = "none";
    document.getElementById("confirm-delete-popup").style.display = "none";
});

document.addEventListener('DOMContentLoaded', () => {
    const addBtn = document.querySelector('.add-btn');
    const cancelBtn = document.querySelector('.btn-cancel');
    const confirmPopupBtn = document.querySelector('#btn-confirm-popup');
    const form = document.getElementById('user-form');
    const addForm = document.getElementById('add-form');
    const confirmPopup = document.getElementById('confirm-popup');
    const confirmDeletePopup = document.getElementById('confirm-delete-popup');

    let currentContactId = null; 

    //Open popup
    addBtn.addEventListener('click', (e) => {
        e.preventDefault();
        addForm.style.display = "flex";
        currentContactId = null; 
    });

    //Close Popup
    cancelBtn.addEventListener('click', (e) => {
        e.preventDefault();
        addForm.style.display = "none";
        form.reset();
    });

    //Close Popup
    confirmPopupBtn.addEventListener('click', (e) => {
        e.preventDefault();
        confirmPopup.style.display = "none";
        form.reset();
    });

    //Add Item
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const description = document.getElementById('description').value;

        const url = currentContactId ? `/api/contacts/${currentContactId}` : '/api/contacts';
        const method = currentContactId ? 'PUT' : 'POST'; 

        fetch(url, {  
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, description })
        })
        .then(response => response.json())
        .then(data => {
            console.log('Form submitted successfully:', data);
            addForm.style.display = "none";
            confirmPopup.style.display = "flex";
            loadContacts(); 
        })
        .catch(error => {
            console.error('Error:', error);
        });
    });

    //Get Data from Database
    const loadContacts = () => {
        fetch('/api/contacts')
        .then(response => response.json())
        .then(data => {
            const tbody = document.querySelector('.content-table tbody');
            tbody.innerHTML = ''; 

            data.forEach((contact, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${contact.name}</td>
                    <td>${contact.description}</td>
                    <td>${new Date(contact.createdAt).toISOString().split('T')[0]}</td>
                    <td>
                        <button class="btn btn-edit" data-id="${contact._id}"><i class="bi bi-pencil-square"></i> Edit</button>
                        <button class="btn btn-delete" data-id="${contact._id}"><i class="bi bi-trash"></i> Delete</button>
                    </td>
                `;
                tbody.appendChild(row);
            });

            //Edit button
            document.querySelectorAll('.btn-edit').forEach(button => {
                button.addEventListener('click', (e) => {
                    const contactId = e.currentTarget.getAttribute('data-id');
                    const contact = data.find(c => c._id === contactId);
                    if (contact) {
                        
                        document.getElementById('name').value = contact.name;
                        document.getElementById('description').value = contact.description;
                        addForm.style.display = "flex";
                        currentContactId = contact._id; 
                    }
                });
            });

            //Delete button
            document.querySelectorAll('.btn-delete').forEach(button => {
                button.addEventListener('click', (e) => {
                    const contactId = e.currentTarget.getAttribute('data-id');
                    showDeleteConfirmation(contactId); 
                });
            });
        })
        .catch(err => console.error('Failed to load contacts:', err));
    };

    //Confirm Delete Popup
    const showDeleteConfirmation = (contactId) => {
        confirmDeletePopup.style.display = "flex";
        const confirmButton = document.querySelector('#btn-confirm-delete-popup');
        confirmButton.onclick = () => {
            deleteContact(contactId); 
        };
    };

    //Delete Function
    const deleteContact = (contactId) => {
        console.log("Deleting contact ID:", contactId); 
        fetch(`/api/contacts/${contactId}`, {
            method: 'DELETE',
        })
        .then(response => {
            if (!response.ok) throw new Error('Failed to delete contact');
            return response.json(); 
        })
        .then(data => {
            console.log('Contact deleted:', data);
            loadContacts(); 
            confirmDeletePopup.style.display = "none";
        })
        .catch(err => {
            console.error('Failed to delete contact:', err);
            confirmDeletePopup.style.display = "none";
        });
    };

    loadContacts(); 
});


