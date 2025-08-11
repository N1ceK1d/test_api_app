<template>
  <v-container>
    <v-data-table
      :headers="headers"
      :items="tableData"
      :loading="isLoading"
      :page.sync="page"
      :items-per-page="limit"
    >
      <template v-slot:top>
        <v-row>
          <v-col cols="4">
            <v-text-field
              v-model="dateFrom"
              label="Date From"
              type="date"
              variant="outlined"
              @change="getData"
            ></v-text-field>
          </v-col>
          <v-col cols="4">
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

Chart.register(BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

const headers = [
  { title: 'ID', key: 'order_id' },
  { title: 'Дата', key: 'date' },
  { title: 'Дата изменения', key: 'last_change_date' },
  { title: 'Скидка %', key: 'discount_percent' },
  { title: 'Цена', key: 'total_price' },
  { title: 'Область', key: 'oblast' },
  { title: 'Склад', key: 'warehouse_name' },
];

const isLoading = ref(false);
const dateFrom = ref('2025-08-05');
const dateTo = ref('2025-08-10');
const page = ref(1);
const limit = ref(100);
const tableData = ref([]);

const chartData = ref({
  labels: [],
  datasets: [
    {
      label: 'Количество заказов',
      data: [],
      backgroundColor: '#4CAF50',
      borderColor: '#388E3C',
      borderWidth: 1
    },
    {
      label: 'Сумма заказов',
      data: [],
      backgroundColor: '#2196F3',
      borderColor: '#1976D2',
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
      text: 'Статистика заказов по складам',
      font: {
        size: 16
      }
    },
    legend: {
      position: 'top'
    },
    tooltip: {
      callbacks: {
        label: function(context) {
          return `${context.dataset.label}: ${context.raw.toLocaleString()}`;
        }
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        callback: function(value) {
          return value.toLocaleString();
        }
      }
    }
  }
});

const updateChartData = () => {
  if (!tableData.value.length) return;

  const warehouseStats = {};

  tableData.value.forEach(item => {
    if (!warehouseStats[item.warehouse_name]) {
      warehouseStats[item.warehouse_name] = {
        count: 0,
        total: 0
      };
    }
    warehouseStats[item.warehouse_name].count += 1;
    warehouseStats[item.warehouse_name].total += item.total_price;
  });

  chartData.value = {
    labels: Object.keys(warehouseStats),
    datasets: [
      {
        ...chartData.value.datasets[0],
        data: Object.values(warehouseStats).map(stat => stat.count)
      },
      {
        ...chartData.value.datasets[1],
        data: Object.values(warehouseStats).map(stat => stat.total)
      }
    ]
  };
};

async function getData() {
  try {
    isLoading.value = true;
    const { data } = await api.get('/orders', {
      params: {
        dateFrom: dateFrom.value,
        dateTo: dateTo.value,
        page: page.value,
        limit: limit.value,
        key: 'E6kUTYrYwZq2tN4QEtyzsbEBk3ie'
      }
    });
    tableData.value = data.data;
  } catch (error) {
    console.error('Ошибка загрузки данных:', error);
  } finally {
    isLoading.value = false;
  }
}

onMounted(getData);
watch(tableData, updateChartData, { deep: true });
</script>

<style scoped>
.chart-container {
  height: 400px;
  margin-top: 30px;
  position: relative;
}
</style>