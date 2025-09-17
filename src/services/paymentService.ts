import { apiGet, apiPost, apiPut, type Payment, type PaymentMethod, type ApiResponse } from "./api"

export type { Payment, PaymentMethod } from "./api"

export interface CreatePaymentData {
    registrationId: string
    paymentMethod: PaymentMethod
    amount: number
    currency?: string
}

export interface PaymentHistory {
    payments: Payment[]
    statistics: {
        totalPaid: number
        totalPending: number
        totalFailed: number
        totalRefunded: number
    }
}

export interface PaymentDashboardData {
    upcomingPayments: Payment[]
    recentPayments: Payment[]
    paymentHistory: Payment[]
    statistics: {
        totalPaid: number
        totalPending: number
        totalFailed: number
        totalRefunded: number
        totalDue: number
    }
}

// Create a new payment
export async function createPayment(paymentData: CreatePaymentData): Promise<Payment> {
    const response = await apiPost<ApiResponse<Payment>>("/payments", paymentData)
    if (!response.data) {
        throw new Error(response.message || "Failed to create payment")
    }
    return response.data
}

// Get payment history for a student
export async function getPaymentHistory(): Promise<ApiResponse<PaymentHistory>> {
    return await apiGet<ApiResponse<PaymentHistory>>("/payments/history")
}

// Get payment dashboard data for a student
export async function getPaymentDashboard(): Promise<ApiResponse<PaymentDashboardData>> {
    return await apiGet<ApiResponse<PaymentDashboardData>>("/payments/dashboard")
}

// Get all payments (admin only)
export async function getAllPayments(params?: {
    status?: string
    registrationId?: string
    startDate?: string
    endDate?: string
    student?: string
}): Promise<ApiResponse<Payment[]>> {
    let endpoint = "/payments"

    if (params) {
        const searchParams = new URLSearchParams()
        if (params.status) searchParams.append("status", params.status)
        if (params.registrationId) searchParams.append("registrationId", params.registrationId)
        if (params.startDate) searchParams.append("startDate", params.startDate)
        if (params.endDate) searchParams.append("endDate", params.endDate)
        if (params.student) searchParams.append("student", params.student)

        if (searchParams.toString()) {
            endpoint += `?${searchParams.toString()}`
        }
    }

    return await apiGet<ApiResponse<Payment[]>>(endpoint)
}

// Get single payment
export async function getPayment(id: string): Promise<ApiResponse<Payment>> {
    return await apiGet<ApiResponse<Payment>>(`/payments/${id}`)
}

// Update payment status (admin only)
export async function updatePaymentStatus(
    paymentId: string,
    status: string,
    transactionId?: string,
    notes?: string
): Promise<Payment> {
    const response = await apiPut<ApiResponse<Payment>>(`/payments/${paymentId}/status`, {
        status,
        transactionId,
        notes,
    })
    if (!response.data) {
        throw new Error(response.message || "Failed to update payment status")
    }
    return response.data
}

// Process payment (simulate payment processing)
export async function processPayment(paymentId: string): Promise<Payment> {
    const response = await apiPost<ApiResponse<Payment>>(`/payments/${paymentId}/process`, {})
    if (!response.data) {
        throw new Error(response.message || "Failed to process payment")
    }
    return response.data
}

// Get payments for a specific registration
export async function getPaymentsByRegistration(registrationId: string): Promise<ApiResponse<Payment[]>> {
    return await apiGet<ApiResponse<Payment[]>>(`/payments/registration/${registrationId}`)
}

// Refund payment (admin only)
export async function refundPayment(paymentId: string, reason?: string): Promise<Payment> {
    const response = await apiPost<ApiResponse<Payment>>(`/payments/${paymentId}/refund`, { reason })
    if (!response.data) {
        throw new Error(response.message || "Failed to refund payment")
    }
    return response.data
}