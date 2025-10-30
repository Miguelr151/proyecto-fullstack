package main

import (
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"os"

	"github.com/gorilla/mux"
	_ "github.com/lib/pq"
)

// =======================
// 🧱 Estructuras (ORM)
// =======================

// Tabla: Habitos
type Habito struct {
	Id             int    `json:"id"`
	Nombre         string `json:"nombre"`
	Descripcion    string `json:"descripcion"`
	MetaFrecuencia string `json:"meta_frecuencia"`
}

// Tabla: Registros
type Registro struct {
	Id         int     `json:"id"`
	Fecha      string  `json:"fecha"`
	Completado bool    `json:"completado"`
	Notas      *string `json:"notas"`
	HabitoId   int     `json:"habito_id"`
}

// =======================
// 🚀 Función Principal
// =======================
func main() {
	// Conectar a la base de datos PostgreSQL
	db, err := sql.Open("postgres", os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	// =======================
	// 🧩 Crear tablas si no existen
	// =======================

	// Tabla de hábitos
	_, err = db.Exec(`CREATE TABLE IF NOT EXISTS habitos (
		id SERIAL PRIMARY KEY,
		nombre TEXT,
		descripcion TEXT,
		meta_frecuencia TEXT
	)`)
	if err != nil {
		log.Fatal(err)
	}

	// Tabla de registros (relacionada con habitos)
	_, err = db.Exec(`CREATE TABLE IF NOT EXISTS registros (
		id SERIAL PRIMARY KEY,
		fecha DATE NOT NULL,
		completado BOOLEAN NOT NULL,
		notas TEXT,
		habito_id INTEGER REFERENCES habitos(id) ON DELETE CASCADE
	)`)
	if err != nil {
		log.Fatal(err)
	}

	// =======================
	// 🔗 Crear router y endpoints
	// =======================
	router := mux.NewRouter()

	// --- Endpoints para HABITOS ---
	router.HandleFunc("/api/go/habitos", getHabitos(db)).Methods("GET")
	router.HandleFunc("/api/go/habitos", createHabito(db)).Methods("POST")
	router.HandleFunc("/api/go/habitos/{id}", getHabito(db)).Methods("GET")
	router.HandleFunc("/api/go/habitos/{id}", updateHabito(db)).Methods("PUT")
	router.HandleFunc("/api/go/habitos/{id}", deleteHabito(db)).Methods("DELETE")

	// --- Endpoints para REGISTROS ---
	router.HandleFunc("/api/go/registros", getRegistros(db)).Methods("GET")
	router.HandleFunc("/api/go/registros", createRegistro(db)).Methods("POST")
	router.HandleFunc("/api/go/registros/{id}", getRegistro(db)).Methods("GET")
	router.HandleFunc("/api/go/registros/{id}", updateRegistro(db)).Methods("PUT")
	router.HandleFunc("/api/go/registros/{id}", deleteRegistro(db)).Methods("DELETE")

	// =======================
	// ⚙️ Aplicar middlewares
	// =======================
	enhancedRouter := enableCORS(jsonContentTypeMiddleware(router))

	// =======================
	// 🚀 Iniciar servidor
	// =======================
	log.Println("Servidor corriendo en puerto 8000 🚀")
	log.Fatal(http.ListenAndServe(":8000", enhancedRouter))
}

// =======================
// 🧠 Middlewares
// =======================

// Habilita CORS para peticiones desde el frontend
func enableCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}
		next.ServeHTTP(w, r)
	})
}

// Establece el tipo de contenido a JSON para todas las respuestas
func jsonContentTypeMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		next.ServeHTTP(w, r)
	})
}

// =======================
// 📦 CRUD para HABITOS
// =======================

// Obtener todos los hábitos
func getHabitos(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		rows, err := db.Query("SELECT * FROM habitos")
		if err != nil {
			log.Fatal(err)
		}
		defer rows.Close()

		habitos := []Habito{}
		for rows.Next() {
			var h Habito
			if err := rows.Scan(&h.Id, &h.Nombre, &h.Descripcion, &h.MetaFrecuencia); err != nil {
				log.Fatal(err)
			}
			habitos = append(habitos, h)
		}
		json.NewEncoder(w).Encode(habitos)
	}
}

// Obtener un hábito por ID
func getHabito(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		vars := mux.Vars(r)
		id := vars["id"]

		var h Habito
		err := db.QueryRow("SELECT * FROM habitos WHERE id = $1", id).
			Scan(&h.Id, &h.Nombre, &h.Descripcion, &h.MetaFrecuencia)
		if err != nil {
			w.WriteHeader(http.StatusNotFound)
			return
		}
		json.NewEncoder(w).Encode(h)
	}
}

// Crear un nuevo hábito
func createHabito(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var h Habito
		json.NewDecoder(r.Body).Decode(&h)

		err := db.QueryRow(
			"INSERT INTO habitos (nombre, descripcion, meta_frecuencia) VALUES ($1, $2, $3) RETURNING id",
			h.Nombre, h.Descripcion, h.MetaFrecuencia,
		).Scan(&h.Id)
		if err != nil {
			log.Fatal(err)
		}
		json.NewEncoder(w).Encode(h)
	}
}

// Actualizar un hábito existente
func updateHabito(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var h Habito
		json.NewDecoder(r.Body).Decode(&h)

		vars := mux.Vars(r)
		id := vars["id"]

		// Actualizar los datos
		_, err := db.Exec(
			"UPDATE habitos SET nombre = $1, descripcion = $2, meta_frecuencia = $3 WHERE id = $4",
			h.Nombre, h.Descripcion, h.MetaFrecuencia, id,
		)
		if err != nil {
			log.Fatal(err)
		}

		// Devolver el dato actualizado desde la base de datos
		var updatedHabito Habito
		err = db.QueryRow(
			"SELECT id, nombre, descripcion, meta_frecuencia FROM habitos WHERE id = $1", id,
		).Scan(&updatedHabito.Id, &updatedHabito.Nombre, &updatedHabito.Descripcion, &updatedHabito.MetaFrecuencia)
		if err != nil {
			log.Fatal(err)
		}

		// Enviar el dato actualizado en la respuesta
		json.NewEncoder(w).Encode(updatedHabito)
	}
}

// Eliminar un hábito
func deleteHabito(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		vars := mux.Vars(r)
		id := vars["id"]

		// Primero verificamos si el hábito existe
		var h Habito
		err := db.QueryRow("SELECT * FROM habitos WHERE id = $1", id).
			Scan(&h.Id, &h.Nombre, &h.Descripcion, &h.MetaFrecuencia)
		if err != nil {
			w.WriteHeader(http.StatusNotFound)
			return
		} else {
			// Si existe, procedemos a eliminarlo
			_, err := db.Exec("DELETE FROM habitos WHERE id = $1", id)
			if err != nil {
				w.WriteHeader(http.StatusNotFound)
				return
			}
			json.NewEncoder(w).Encode("Hábito eliminado correctamente")
		}
	}
}

// =======================
// 🗓️ CRUD para REGISTROS
// =======================

// Obtener todos los registros
func getRegistros(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		rows, err := db.Query("SELECT * FROM registros")
		if err != nil {
			log.Fatal(err)
		}
		defer rows.Close()

		registros := []Registro{}
		for rows.Next() {
			var rg Registro
			if err := rows.Scan(&rg.Id, &rg.Fecha, &rg.Completado, &rg.Notas, &rg.HabitoId); err != nil {
				log.Fatal(err)
			}
			registros = append(registros, rg)
		}
		json.NewEncoder(w).Encode(registros)
	}
}

// Obtener un registro por ID
func getRegistro(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		vars := mux.Vars(r)
		id := vars["id"]

		var rg Registro
		err := db.QueryRow("SELECT * FROM registros WHERE id = $1", id).
			Scan(&rg.Id, &rg.Fecha, &rg.Completado, &rg.Notas, &rg.HabitoId)
		if err != nil {
			w.WriteHeader(http.StatusNotFound)
			return
		}
		json.NewEncoder(w).Encode(rg)
	}
}

// Crear un nuevo registro
func createRegistro(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var rg Registro
		json.NewDecoder(r.Body).Decode(&rg)

		err := db.QueryRow(
			"INSERT INTO registros (fecha, completado, notas, habito_id) VALUES ($1, $2, $3, $4) RETURNING id",
			rg.Fecha, rg.Completado, rg.Notas, rg.HabitoId,
		).Scan(&rg.Id)
		if err != nil {
			log.Fatal(err)
		}
		json.NewEncoder(w).Encode(rg)
	}
}

// Actualizar un registro existente
func updateRegistro(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var rg Registro
		json.NewDecoder(r.Body).Decode(&rg)

		vars := mux.Vars(r)
		id := vars["id"]

		// Actualizar los datos
		_, err := db.Exec(
			"UPDATE registros SET fecha = $1, completado = $2, notas = $3, habito_id = $4 WHERE id = $5",
			rg.Fecha, rg.Completado, rg.Notas, rg.HabitoId, id,
		)
		if err != nil {
			log.Fatal(err)
		}

		// Devolver el dato actualizado de la base de datos
		var updatedRegistro Registro
		err = db.QueryRow(
			"SELECT id, fecha, completado, notas, habito_id FROM registros WHERE id = $1",
			id,
		).Scan(&updatedRegistro.Id, &updatedRegistro.Fecha, &updatedRegistro.Completado, &updatedRegistro.Notas, &updatedRegistro.HabitoId)
		if err != nil {
			log.Fatal(err)
		}

		// Enviar el dato actualizado en la respuesta
		json.NewEncoder(w).Encode(updatedRegistro)
	}
}

// Eliminar un registro
func deleteRegistro(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		vars := mux.Vars(r)
		id := vars["id"]

		// Primero verificamos si el registro existe
		var rg Registro
		err := db.QueryRow("SELECT * FROM registros WHERE id = $1", id).
			Scan(&rg.Id, &rg.Fecha, &rg.Completado, &rg.Notas, &rg.HabitoId)
		if err != nil {
			w.WriteHeader(http.StatusNotFound)
			return
		} else {
			// Si existe, procedemos a eliminarlo
			_, err := db.Exec("DELETE FROM registros WHERE id = $1", id)
			if err != nil {
				w.WriteHeader(http.StatusNotFound)
				return
			}
			json.NewEncoder(w).Encode("Registro eliminado correctamente")
		}
	}
}
