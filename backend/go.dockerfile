FROM golang:1.25.3

WORKDIR /app

# Copiamos solo los archivos de dependencias primero
COPY go.mod go.sum ./

#  Descargar dependencias correctamente
RUN go mod download

# Ahora copiamos el resto del código
COPY . .

# Compilar la app
RUN go build -o api .

EXPOSE 8000

#  Ejecutar el binario
CMD ["./api"]
