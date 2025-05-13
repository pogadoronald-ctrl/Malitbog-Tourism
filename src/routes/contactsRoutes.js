const express = require('express');
const router = express.Router();
const contactsControllers = require('../controllers/contactsControllers');

router.post('/', contactsControllers.createContact);
router.get('/', contactsControllers.getContacts);

router.put('/:id', contactsControllers.updateContact);
router.delete('/:id', contactsControllers.deleteContact);

module.exports = router;
