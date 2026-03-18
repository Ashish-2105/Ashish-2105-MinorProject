document.addEventListener("DOMContentLoaded", () => {
    const cards = document.querySelectorAll(".listing-card");

    cards.forEach(card => {
        // Create shine element
        const shine = document.createElement("div");
        shine.classList.add("card-shine");
        card.appendChild(shine);

        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const percentX = (x - centerX) / centerX;
            const percentY = (y - centerY) / centerY;

            const maxRotation = 10; // degrees

            // 3D Tilt
            card.style.transform = `perspective(1000px) rotateX(${-percentY * maxRotation}deg) rotateY(${percentX * maxRotation}deg) translateZ(10px)`;

            // Shine follow
            const shineX = (x / rect.width) * 100;
            const shineY = (y / rect.height) * 100;
            shine.style.background = `radial-gradient(circle at ${shineX}% ${shineY}%, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 80%)`;
            shine.style.opacity = "1";
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)`;
            shine.style.opacity = "0";
        });
    });
});
