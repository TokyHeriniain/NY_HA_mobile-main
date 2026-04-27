import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    marginBottom: 50,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
    fontSize: 14,
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 5,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },

  filtersScroll: {
    backgroundColor: '#fff',
    margin: 5,
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: 20,  
    paddingVertical: 5,   
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
    borderColor: '#e0e0e0',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#fff',
    borderColor: '#2a9d8f',
  },
  
  dateFilterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#fff',
    gap: 8,
  },
  dateFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    gap: 6,
    flex: 1,
  },
  dateFilterButtonInactive: {
    backgroundColor: '#f5f5f5',
    borderColor: '#f0f0f0',
  },
  dateFilterText: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
  },
  dateFilterSeparator: {
    fontSize: 16,
    color: '#999',
    fontWeight: '500',
  },
  dateFilterClear: {
    padding: 4,
  },
 
  summaryContainer: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    marginHorizontal: 15,
    marginTop: 5,
    marginBottom: 15,
    borderRadius: 8,
    padding: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingLeft: 10,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: '#999',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 5,
  },

  listContent: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  cardIcon: {
    width: 45,
    height: 45,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  cardContrat: {
    fontSize: 11,
    color: '#999',
    marginBottom: 8,
  },
  cardAction: {
    paddingLeft: 8,
  },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 3,
  },

  datesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  echeanceItem: {
    marginLeft: 15,
  },
  dateLabel: {
    fontSize: 10,
    color: '#999',
    marginLeft: 4,
  },
  dateValue: {
    fontSize: 12,
    color: '#333',
    marginLeft: 4,
  },
  dateExpired: {
    color: '#e63946',
    fontWeight: '600',
  },
  dateSoon: {
    color: '#f4a261',
    fontWeight: '600',
  },

  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    borderRadius: 6,
    marginTop: 8,
  },
  alertSoon: {
    backgroundColor: '#fff3e0',
  },
  alertExpired: {
    backgroundColor: '#ffe5e5',
  },
  alertText: {
    fontSize: 11,
    marginLeft: 5,
    flex: 1,
  },
  alertTextExpired: {
    color: '#e63946',
  },

  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
    marginTop: 15,
  },
  emptySubtext: {
    fontSize: 13,
    color: '#bbb',
    marginTop: 5,
    textAlign: 'center',
    paddingHorizontal: 30,
  },

  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  errorText: {
    marginTop: 16,
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#e63946',
    paddingHorizontal: 28,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default styles;
