<script setup>
    import { formatPrice } from "../lib/money.js";
    import StatusChip from "./StatusChip.vue";

    defineProps({
        products: { type: Array, required: true },
        // _id -> true for a row whose Disable / Activate request is running.
        busy: { type: Object, default: () => ({}) },
    });
    defineEmits(["update", "disable", "activate"]);
</script>

<template>
    <!-- Explicit roles: below 1100px CSS turns the rows into cards, which drops the native table semantics. -->
    <table class="cm-admin-table" role="table" aria-label="Products">
        <thead role="rowgroup">
            <tr role="row">
                <th role="columnheader" scope="col">Name</th>
                <th role="columnheader" scope="col">Description</th>
                <th role="columnheader" scope="col">Price</th>
                <th role="columnheader" scope="col">Availability</th>
                <th role="columnheader" scope="col">Actions</th>
            </tr>
        </thead>
        <tbody role="rowgroup">
            <tr v-for="product in products" :key="product._id" role="row" class="cm-admin-row">
                <td :id="`product-name-${product._id}`" role="cell" class="cm-admin-name">
                    {{ product.name }}
                </td>
                <td role="cell" class="cm-admin-description">{{ product.description }}</td>
                <td role="cell" class="cm-admin-price">{{ formatPrice(product.price) }}</td>
                <td role="cell" class="cm-admin-status">
                    <StatusChip :active="product.isActive === true" />
                </td>
                <td role="cell" class="cm-admin-actions">
                    <div class="cm-row-actions">
                        <button
                            type="button"
                            class="cm-row-update"
                            :aria-describedby="`product-name-${product._id}`"
                            @click="$emit('update', product)"
                        >
                            Update
                        </button>
                        <button
                            v-if="product.isActive === true"
                            :id="`status-button-${product._id}`"
                            type="button"
                            class="btn btn-secondary cm-row-button"
                            :disabled="busy[product._id] === true"
                            @click="$emit('disable', product)"
                        >
                            Disable
                        </button>
                        <button
                            v-else
                            :id="`status-button-${product._id}`"
                            type="button"
                            class="btn btn-primary cm-row-button"
                            :disabled="busy[product._id] === true"
                            @click="$emit('activate', product)"
                        >
                            Activate
                        </button>
                    </div>
                </td>
            </tr>
            <tr v-if="products.length === 0" role="row">
                <td role="cell" colspan="5" class="cm-admin-empty">No products found.</td>
            </tr>
        </tbody>
    </table>
</template>
