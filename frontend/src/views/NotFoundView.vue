<script setup>
import PageHeader from '@/components/PageHeader.vue';
import BaseCard from '@/components/BaseCard.vue';
</script>

<template>
  <PageHeader title="Page Not Found" subtitle="The page you are looking for does not exist." />
  <BaseCard>
    <p>Use the navigation above, or go back to the <RouterLink to="/students">Students</RouterLink> page.</p>
  </BaseCard>
</template>
