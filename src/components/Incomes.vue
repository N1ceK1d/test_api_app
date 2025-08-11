<template>
  <v-container>
    <v-data-table
      :headers="headers"
      :items="incomes_data"
      :loading="isLoading"
      :items-per-page="limit"
      :page.sync="page"
      @update:options="getData"
    >
      <template v-slot:top>
        <v-row>
          <v-col cols="4" class="mb-1">
            <v-text-field
              v-model="dateFrom"
              label="Date From"
              type="date"
              variant="outlined"
              @change="getData"
            ></v-text-field>
          </v-col>
          <v-col cols="4" class="mb-1">
            <v-text-field
              v-model="dateTo"
              label="Date To"
              type="date"
              variant="outlined"
              @change="getData"
            ></v-text-field>
          </v-col>
        </v-row>
      </template>
    </v-data-table>

    <Bar v-if="chartData.labels.length" :data="chartData" :options="chartOptions" />
  </v-container>
</template>

<script setup>
import api from '@/services/api';
import { ref, watch, onMounted } from 'vue';
import { Bar } from 'vue-chartjs';
import { Chart, BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend } from 'chart.js';

Chart.register(BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

const headers = [
  { title: 'ID', key: 'income_id' },
  { title: 'Дата открытия', key: 'date' },
  { title: 'Дата закрытия', key: 'date_close' },
  { title: 'Штрихкод', key: 'barcode' },
  { title: 'Артикул', key: 'nm_id' },
  { title: 'Количество', key: 'quantity' },
  { title: 'Итоговая цена', key: 'total_price' },
  { title: 'Название склада', key: 'warehouse_name' },
];

const isLoading = ref(false);
const dateFrom = ref('2025-07-01');
const dateTo = ref('2025-08-10');
const page = ref(1);
const limit = ref(100);
const incomes_data = ref([]);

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
  plugins: {
    title: {
      display: true,
      text: 'Статистика по складам',
    },
  },
  scales: {
    y: {
      beginAtZero: true
    }
  }
});

const updateChartData = () => {
  if (!incomes_data.value.length) return;

  const warehouseGroups = incomes_data.value.reduce((acc, item) => {
    acc[item.warehouse_name] = (acc[item.warehouse_name] || 0) + item.quantity;
    return acc;
  }, {});

  chartData.value = {
    labels: Object.keys(warehouseGroups),
    datasets: [{
      label: 'Количество товаров',
      data: Object.values(warehouseGroups),
      backgroundColor: 'rgba(54, 162, 235, 0.5)',
      borderColor: 'rgba(54, 162, 235, 1)',
      borderWidth: 1
    }]
  };
};

async function getData() {
  try {
    isLoading.value = true;
    const request = await api.get('/incomes', {
      params: {
        dateFrom: dateFrom.value,
        dateTo: dateTo.value,
        page: page.value,
        limit: limit.value,
        key: 'E6kUTYrYwZq2tN4QEtyzsbEBk3ie'
      }
    });
    incomes_data.value = request.data.data;
    updateChartData();
  } catch (error) {
    console.error(error);
  } finally {
    isLoading.value = false;
  }
}

onMounted(getData);

watch(incomes_data, updateChartData);
</script>