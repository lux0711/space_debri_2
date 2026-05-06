document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form');
    const dateInput = document.querySelector('#dateInput');
    const submitBtn = document.querySelector('#submitBtn');

    form.addEventListener('submit', async (event) => {
        event.preventDefault(); // Prevent form from reloading the page

        const date = dateInput.value;
        if (date) {
            try {
                // Send POST request to Flask backend
                const response = await fetch('http://localhost:5000/process-date', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ date })
                });

                const result = await response.json();
                alert(result.message); // Display the response message

            } catch (error) {
                console.error('Error:', error);
                alert('Failed to process date.');
            }
        }
    });
});