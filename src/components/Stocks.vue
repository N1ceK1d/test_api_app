<template>
  <v-container>
    <v-data-table
      :headers="headers"
      :items="stocks_data"
      :loading="isLoading"
      :items-per-page="limit"
      :page.sync="page"
    >
      <template v-slot:top>
        <v-row>
          <v-col cols="4" class="mb-1">
            <v-text-field
              v-model="dateFrom"
              label="Date From"
              type="date"
              variant="outlined"
              :min="minDate"
              @change="getData"
            ></v-text-field>
          </v-col>
        </v-row>
      </template>
    </v-data-table>

    <div class="chart-container">
      <Bar 
        v-if="chartData.labels.length" 
        :data="chartData" 
        :options="chartOptions" 
      />
    </div>
  </v-container>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { Bar } from 'vue-chartjs';
import { Chart, BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend } from 'chart.js';
import api from '@/services/api';

// Регистрация компонентов Chart.js
Chart.register(BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

const headers = [
  { title: 'ID', key: 'income_id' },
  { title: 'Дата', key: 'date' },
  { title: 'Штрихкод', key: 'barcode' },
  { title: 'Артикул', key: 'nm_id' },
  { title: 'Количество', key: 'quantity' },
  { title: 'Склад', key: 'warehouse_name' },
];

const isLoading = ref(false);
const minDate = new Date().toISOString().split('T')[0]; 
const dateFrom = ref(minDate); 
const page = ref(1);
const limit = ref(100);
const stocks_data = ref([]);

const chartData = ref({
  labels: [],
  datasets: [
    {
      label: 'Количество товаров',
      data: [],
      backgroundColor: 'rgba(54, 162, 235, 0.5)',
      borderColor: 'rgba(54, 162, 235, 1)',
      borderWidth: 1
    }
  ]
});

const chartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    title: {
      display: true,
      text: 'Статистика по складам',
      font: {
        size: 16
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true
    }
  }
});

const updateChartData = () => {
  if (!stocks_data.value.length) return;

  const warehouseGroups = stocks_data.value.reduce((acc, item) => {
    if (item.warehouse_name && item.quantity) {
      acc[item.warehouse_name] = (acc[item.warehouse_name] || 0) + item.quantity;
    }
    return acc;
  }, {});

  chartData.value = {
    labels: Object.keys(warehouseGroups),
    datasets: [{
      ...chartData.value.datasets[0],
      data: Object.values(warehouseGroups)
    }]
  };
};

async function getData() {
  try {
    isLoading.value = true;
    const response = await api.get('/stocks', {
      params: {
        dateFrom: dateFrom.value,
        page: page.value,
        key: 'E6kUTYrYwZq2tN4QEtyzsbEBk3ie'
      }
    });
    stocks_data.value = response.data.data || [];
  } catch (error) {
    console.error('Ошибка загрузки данных:', error.response?.data?.message || error.message);
  } finally {
    isLoading.value = false;
  }
}

onMounted(getData);
watch(stocks_data, updateChartData, { deep: true });
</script>

<style scoped>
.chart-container {
  height: 400px;
  margin-top: 30px;
  position: relative;
}
</style>