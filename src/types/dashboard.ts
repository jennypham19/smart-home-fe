export interface ITotalOrderForDashboard{
  order: {
    approved: number,
    rejected: number
  },
  exchange: {
    approved: number,
    rejected: number
  },
  total: {
    approved: number,
    rejected: number,
    all: number
  }
}