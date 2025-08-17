document.addEventListener('DOMContentLoaded', () => {
  // Elementos del DOM
  const idInput = document.getElementById('idInput');
  const nombreDisplay = document.getElementById('nombre');
  const messageEl = document.getElementById('message');
  const carButtons = document.querySelectorAll('.car-btn');
  const telefonoInput = document.getElementById('telefonoInput');

  // Validación del ID en tiempo real
  idInput.addEventListener('input', async () => {
    const id = idInput.value.trim();
    nombreDisplay.textContent = '';
    messageEl.textContent = '';
    
    if (id.length < 3) return;

    try {
      const response = await fetch(`/api/estudiantes/${encodeURIComponent(id)}`);
      const data = await response.json();
      
      if (data?.nombre) {
        nombreDisplay.textContent = `Hola, ${data.nombre}`;
        nombreDisplay.dataset.valid = '1';
      } else {
        nombreDisplay.textContent = 'ID no encontrado';
        nombreDisplay.dataset.valid = '0';
      }
    } catch (error) {
      nombreDisplay.textContent = 'Error al consultar ID';
      nombreDisplay.dataset.valid = '0';
    }
  });

  // Manejo de los botones de opinión
  carButtons.forEach(button => {
    button.addEventListener('click', async function() {
      const id = idInput.value.trim();
      
      // Validación
      if (!id || nombreDisplay.dataset.valid !== '1') {
        showMessage('Ingresa un ID válido primero', 'error');
        return;
      }

      // Deshabilitar botones temporalmente
      toggleButtons(true);
      
      // Guardar posición original
      const originalPosition = this.style.left;
      
      // Animación
      this.classList.add('run');

      try {
        const telefono = telefonoInput.value.trim();
        const opinion = this.dataset.opinion;
        
        const response = await fetch('/api/responder', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, telefono, opinion })
        });
        
        const result = await response.json();
        showMessage(result.ok ? '✅ Respuesta guardada' : '❌ Error al guardar', 
                   result.ok ? 'success' : 'error');
      } catch (error) {
        showMessage('Error de conexión', 'error');
        console.error('Error:', error);
      } finally {
        // Restablecer después de 2 segundos
        setTimeout(() => {
          this.classList.remove('run');
          this.style.left = originalPosition;
          toggleButtons(false);
        }, 2000);
      }
    });
  });

  // Función para mostrar mensajes
  function showMessage(text, type) {
    messageEl.textContent = text;
    messageEl.className = `message ${type}`;
  }

  // Función para habilitar/deshabilitar botones
  function toggleButtons(disabled) {
    carButtons.forEach(btn => {
      btn.disabled = disabled;
      btn.style.pointerEvents = disabled ? 'none' : 'auto';
    });
  }
});