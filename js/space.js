document.addEventListener('DOMContentLoaded', () => {
    // Referencias del DOM
    const inputBuscar = document.getElementById('inputBuscar');
    const btnBuscar = document.getElementById('btnBuscar');
    const contenedor = document.getElementById('contenedor');

    //API de la NASA 
    const API_BASE_URL = 'https://images-api.nasa.gov/search';

    // Búsqueda
    btnBuscar.addEventListener('click', () => {
        const query = inputBuscar.value.trim(); // Obtener y limpiar el valor de búsqueda
        if (query) {
            fetchImages(query);
        } else {
            // Mostrar un mensaje si el campo está vacío
            contenedor.innerHTML = '<p class="text-center mt-4">Por favor, ingrese un término de búsqueda.</p>';
        }
    });

    /**
     * Realiza la solicitud (fetch) a la API de la NASA.
     * @param {string} query El término de búsqueda del usuario.
     */
    async function fetchImages(query) {
        // 1. Construir la URL con el parámetro 'q' (consulta) y 'media_type=image'
        // encodeURIComponent se usa para manejar espacios y caracteres especiales.
        const url = `${API_BASE_URL}?q=${encodeURIComponent(query)}&media_type=image`;

        // Mostrar un mensaje de carga
        contenedor.innerHTML = '<p class="text-center mt-4">Cargando imágenes...</p>';

        try {
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`Error en la solicitud: ${response.status}`);
            }

            const data = await response.json();
            
            // 2. Procesar y mostrar los resultados
            displayResults(data);

        } catch (error) {
            console.error('Error al realizar la búsqueda:', error);
            contenedor.innerHTML = `<p class="text-center mt-4 text-danger">Ocurrió un error al buscar las imágenes: ${error.message}</p>`;
        }
    }

    /**
     * Procesa la respuesta JSON y muestra las imágenes en el contenedor.
     * @param {object} data La respuesta JSON de la API de la NASA.
     */
    function displayResults(data) {
        contenedor.innerHTML = ''; // Limpiar resultados anteriores

        // La información relevante está en data.collection.items
        const items = data.collection.items;

        if (items && items.length > 0) {
            // Usar una fila con columnas de Bootstrap para un diseño de cuadrícula
            const row = document.createElement('div');
            row.className = 'row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4';

            items.forEach(item => {
                // La imagen preview (miniatura) está en el array 'links'
                const imageLink = item.links ? item.links.find(link => link.rel === 'preview') : null;
                const imageSrc = imageLink ? imageLink.href : 'https://via.placeholder.com/400x300?text=No+Image'; // Placeholder si no hay imagen
                
                // La metadata (título, descripción, fecha) está en el primer elemento del array 'data'
                const metadata = item.data[0];
                const title = metadata.title || 'Sin Título';
                // La descripción puede ser muy larga, se recomienda una clase CSS para limitarla
                const description = metadata.description || 'Sin descripción disponible.'; 
                const dateCreated = metadata.date_created ? new Date(metadata.date_created).toLocaleDateString('es-ES') : 'Sin fecha';

                // Crear la estructura de la tarjeta (card) de Bootstrap
                const col = document.createElement('div');
                col.className = 'col';

                col.innerHTML = `
                    <div class="card shadow-sm h-100">
                        <img src="${imageSrc}" class="card-img-top" alt="${title}" loading="lazy">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title">${title}</h5>
                            <p class="card-text mb-auto description-text">${description}</p>
                            <div class="d-flex justify-content-end align-items-center pt-2 border-top mt-2">
                                <small class="text-muted">Fecha: ${dateCreated}</small>
                            </div>
                        </div>
                    </div>
                `;
                row.appendChild(col);
            });

            contenedor.appendChild(row);
        } else {
            contenedor.innerHTML = `<p class="text-center mt-4">No se encontraron resultados para "${query}".</p>`;
        }
    }
});