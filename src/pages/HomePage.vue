<script setup>
    import FeaturedSection from "../components/FeaturedSection.vue";
    import heroBowl from "../assets/hero-bowl-light.jpg";
</script>

<template>
    <section class="hero-band cm-hero">
        <div class="cm-hero-copy">
            <h1 class="display">MATCHA</h1>
            <p class="cm-hero-tagline">Stone-ground, one bowl at a time.</p>
        </div>
        <img class="cm-hero-bowl" :src="heroBowl" alt="" />
    </section>
    <FeaturedSection />
</template>
