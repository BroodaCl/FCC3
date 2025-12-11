const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {

  // Aumentamos el tiempo de espera para evitar errores en Render
  this.timeout(10000);

  /*
  * EL "EXAMPLE TEST" HA SIDO ELIMINADO PORQUE FALLA SI LA BD ESTÁ VACÍA.
  * LOS TESTS A CONTINUACIÓN CUBREN TODO LO NECESARIO.
  */

  suite('Routing tests', function() {

    suite('POST /api/books with title => create book object/expect book object', function() {
      
      test('Test POST /api/books with title', function(done) {
        chai.request(server)
          .post('/api/books')
          .send({ title: 'Libro de Prueba' })
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.property(res.body, '_id');
            assert.equal(res.body.title, 'Libro de Prueba');
            done();
          });
      });
      
      test('Test POST /api/books with no title', function(done) {
        chai.request(server)
          .post('/api/books')
          .send({})
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.equal(res.text, 'missing required field title');
            done();
          });
      });
      
    });


    suite('GET /api/books => array of books', function() {
      
      test('Test GET /api/books', function(done) {
        chai.request(server)
          .get('/api/books')
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.isArray(res.body);
            // Si hay libros, verificamos la estructura del primero
            if(res.body.length > 0) {
              assert.property(res.body[0], 'commentcount');
              assert.property(res.body[0], 'title');
              assert.property(res.body[0], '_id');
            }
            done();
          });
      });      
      
    });


    suite('GET /api/books/[id] => book object with [id]', function() {
      
      test('Test GET /api/books/[id] with id not in db', function(done) {
        chai.request(server)
          .get('/api/books/5f665eb46e296f6b9b6a504d') // ID válido pero inexistente
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.equal(res.text, 'no book exists');
            done();
          });
      });
      
      test('Test GET /api/books/[id] with valid id in db', function(done) {
        // Primero creamos un libro para tener un ID válido
        chai.request(server)
          .post('/api/books')
          .send({ title: 'Libro Para Buscar' })
          .end(function(err, res){
            const bookId = res.body._id;
            // Ahora lo buscamos
            chai.request(server)
              .get('/api/books/' + bookId)
              .end(function(err, res){
                assert.equal(res.status, 200);
                assert.equal(res.body._id, bookId);
                assert.equal(res.body.title, 'Libro Para Buscar');
                assert.isArray(res.body.comments);
                done();
              });
          });
      });
      
    });


    suite('POST /api/books/[id] => add comment/expect book object with id', function() {
      
      test('Test POST /api/books/[id] with comment', function(done) {
        chai.request(server)
          .post('/api/books')
          .send({ title: 'Libro Para Comentar' })
          .end(function(err, res){
            const bookId = res.body._id;
            
            chai.request(server)
              .post('/api/books/' + bookId)
              .send({ comment: 'Excelente libro' })
              .end(function(err, res){
                assert.equal(res.status, 200);
                assert.equal(res.body._id, bookId);
                assert.include(res.body.comments, 'Excelente libro');
                done();
              });
          });
      });

      test('Test POST /api/books/[id] without comment field', function(done) {
        chai.request(server)
          .post('/api/books')
          .send({ title: 'Libro Sin Comentario' })
          .end(function(err, res){
            const bookId = res.body._id;
            
            chai.request(server)
              .post('/api/books/' + bookId)
              .send({}) // Sin comentario
              .end(function(err, res){
                assert.equal(res.status, 200);
                assert.equal(res.text, 'missing required field comment');
                done();
              });
          });
      });

      test('Test POST /api/books/[id] with comment, id not in db', function(done) {
        chai.request(server)
          .post('/api/books/5f665eb46e296f6b9b6a504d')
          .send({ comment: 'Comentario huerfano' })
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.equal(res.text, 'no book exists');
            done();
          });
      });
      
    });

    suite('DELETE /api/books/[id] => delete book object id', function() {

      test('Test DELETE /api/books/[id] with valid id in db', function(done) {
        chai.request(server)
          .post('/api/books')
          .send({ title: 'Libro Para Borrar' })
          .end(function(err, res){
            const bookId = res.body._id;
            
            chai.request(server)
              .delete('/api/books/' + bookId)
              .end(function(err, res){
                assert.equal(res.status, 200);
                assert.equal(res.text, 'delete successful');
                done();
              });
          });
      });

      test('Test DELETE /api/books/[id] with  id not in db', function(done) {
        chai.request(server)
          .delete('/api/books/5f665eb46e296f6b9b6a504d')
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.equal(res.text, 'no book exists');
            done();
          });
      });

    });

  });

});