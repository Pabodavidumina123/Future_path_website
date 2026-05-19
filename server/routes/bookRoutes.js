const express = require('express');
const router = express.Router();
const { getBooks } = require('../controllers/bookController');

router.route('/').get(getBooks);

module.exports = router;
