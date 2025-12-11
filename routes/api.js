/*
*
*
* Complete the API routing below
* * */

'use strict';

const mongoose = require('mongoose');

module.exports = function (app) {

  // Conexión a la base de datos (asegúrate de que DB esté en tu .env)
  mongoose.connect(process.env.DB, { useNewUrlParser: true, useUnifiedTopology: true });

  // Definición del Esquema y Modelo
  const bookSchema = new mongoose.Schema({
    title: { type: String, required: true },
    comments: [String]
  });

  const Book = mongoose.model('Book', bookSchema);

  app.route('/api/books')
    // 1. OBTENER TODOS LOS LIBROS
    .get(async function (req, res){
      try {
        const books = await Book.find({});
        // Formateamos la respuesta para incluir commentcount
        const formattedBooks = books.map(book => {
          return {
            _id: book._id,
            title: book.title,
            comments: book.comments,
            commentcount: book.comments.length
          }
        });
        res.json(formattedBooks);
      } catch (err) {
        res.json([]);
      }
    })
    
    // 2. CREAR UN NUEVO LIBRO
    .post(async function (req, res){
      let title = req.body.title;
      
      if (!title) {
        return res.send('missing required field title');
      }

      try {
        const newBook = new Book({ title: title, comments: [] });
        const savedBook = await newBook.save();
        res.json({ _id: savedBook._id, title: savedBook.title });
      } catch (err) {
        res.send('error saving book');
      }
    })
    
    // 3. BORRAR TODOS LOS LIBROS
    .delete(async function(req, res){
      try {
        await Book.deleteMany({});
        res.send('complete delete successful');
      } catch (err) {
        res.send('error deleting');
      }
    });

  app.route('/api/books/:id')
    // 4. OBTENER UN LIBRO POR ID
    .get(async function (req, res){
      let bookid = req.params.id;
      
      try {
        const book = await Book.findById(bookid);
        if (!book) {
          return res.send('no book exists');
        }
        res.json({
          _id: book._id,
          title: book.title,
          comments: book.comments
        });
      } catch (err) {
        res.send('no book exists');
      }
    })
    
    // 5. AGREGAR COMENTARIO A UN LIBRO
    .post(async function(req, res){
      let bookid = req.params.id;
      let comment = req.body.comment;

      if (!comment) {
        return res.send('missing required field comment');
      }

      try {
        const book = await Book.findById(bookid);
        if (!book) {
          return res.send('no book exists');
        }

        book.comments.push(comment);
        await book.save();

        res.json({
          _id: book._id,
          title: book.title,
          comments: book.comments
        });
      } catch (err) {
        res.send('no book exists');
      }
    })
    
    // 6. BORRAR UN LIBRO POR ID
    .delete(async function(req, res){
      let bookid = req.params.id;
      
      try {
        const deletedBook = await Book.findByIdAndDelete(bookid);
        if (!deletedBook) {
          return res.send('no book exists');
        }
        res.send('delete successful');
      } catch (err) {
        res.send('no book exists');
      }
    });
  
};
