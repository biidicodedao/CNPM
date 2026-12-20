const express = require('express')
const { handleSearchBooks, handleGetSuggestions } = require('../controllers/bookController')

const router = express.Router()

router.get('/search', handleSearchBooks)
router.get('/suggestions', handleGetSuggestions)

module.exports = router
