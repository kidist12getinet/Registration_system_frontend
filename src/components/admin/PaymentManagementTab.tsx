"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { FaCreditCard, FaCheckCircle, FaClock, FaTimes, FaUndo, FaEye, FaFilter, FaEdit } from "react-icons/fa"
import { getAllPayments, updatePaymentStatus, processPayment, refundPayment, type Payment } from "../../services/paymentService"

const PaymentManagementTab: React.FC = () => {
    const [payments, setPayments] = useState<Payment[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
    const [showStatusModal, setShowStatusModal] = useState(false)
    const [showRefundModal, setShowRefundModal] = useState(false)
    const [statusFilter, setStatusFilter] = useState("all")
    const [methodFilter, setMethodFilter] = useState("all")

    useEffect(() => {
        fetchPayments()
    }, [])

    const fetchPayments = async () => {
        try {
            setLoading(true)
            const response = await getAllPayments()
            setPayments(response.data || [])
        } catch (error) {
            setError(error instanceof Error ? error.message : "Failed to fetch payments")
        } finally {
            setLoading(false)
        }
    }

    const handleStatusUpdate = async (paymentId: string, newStatus: string, transactionId?: string, notes?: string) => {
        try {
            await updatePaymentStatus(paymentId, newStatus, transactionId, notes)
            await fetchPayments()
            setShowStatusModal(false)
            setSelectedPayment(null)
        } catch (error) {
            setError(error instanceof Error ? error.message : "Failed to update payment status")
        }
    }

    const handleProcessPayment = async (paymentId: string) => {
        try {
            await processPayment(paymentId)
            await fetchPayments()
        } catch (error) {
            setError(error instanceof Error ? error.message : "Failed to process payment")
        }
    }

    const handleRefund = async (paymentId: string, reason?: string) => {
        try {
            await refundPayment(paymentId, reason)
            await fetchPayments()
            setShowRefundModal(false)
            setSelectedPayment(null)
        } catch (error) {
            setError(error instanceof Error ? error.message : "Failed to refund payment")
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        })
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "Completed":
                return "bg-green-100 text-green-800"
            case "Pending":
                return "bg-yellow-100 text-yellow-800"
            case "Failed":
                return "bg-red-100 text-red-800"
            case "Refunded":
                return "bg-gray-100 text-gray-800"
            default:
                return "bg-gray-100 text-gray-800"
        }
    }

    const filteredPayments = payments.filter((payment) => {
        const statusMatch = statusFilter === "all" || payment.status === statusFilter
        const methodMatch = methodFilter === "all" || payment.paymentMethod === methodFilter
        return statusMatch && methodMatch
    })

    const paymentStats = {
        total: payments.length,
        completed: payments.filter(p => p.status === "Completed").length,
        pending: payments.filter(p => p.status === "Pending").length,
        failed: payments.filter(p => p.status === "Failed").length,
        refunded: payments.filter(p => p.status === "Refunded").length,
        totalAmount: payments.reduce((sum, p) => sum + p.amount, 0),
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#424747]"></div>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-[#424747]">Payment Management</h2>
                <button
                    onClick={fetchPayments}
                    className="bg-[#424747] text-white px-4 py-2 rounded hover:bg-[#333] transition-colors flex items-center gap-2"
                >
                    <FaFilter size={14} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            {/* Payment Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6">
                    <div className="flex items-center">
                        <div className="bg-blue-100 p-3 rounded-full mr-4">
                            <FaCreditCard className="text-blue-600 text-xl" />
                        </div>
                        <div>
                            <h3 className="text-lg font-medium text-[#424747] mb-1">Total Payments</h3>
                            <p className="text-3xl font-bold text-[#424747]">{paymentStats.total}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6">
                    <div className="flex items-center">
                        <div className="bg-green-100 p-3 rounded-full mr-4">
                            <FaCheckCircle className="text-green-600 text-xl" />
                        </div>
                        <div>
                            <h3 className="text-lg font-medium text-[#424747] mb-1">Completed</h3>
                            <p className="text-3xl font-bold text-[#424747]">{paymentStats.completed}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg p-6">
                    <div className="flex items-center">
                        <div className="bg-yellow-100 p-3 rounded-full mr-4">
                            <FaClock className="text-yellow-600 text-xl" />
                        </div>
                        <div>
                            <h3 className="text-lg font-medium text-[#424747] mb-1">Pending</h3>
                            <p className="text-3xl font-bold text-[#424747]">{paymentStats.pending}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6">
                    <div className="flex items-center">
                        <div className="bg-purple-100 p-3 rounded-full mr-4">
                            <FaCreditCard className="text-purple-600 text-xl" />
                        </div>
                        <div>
                            <h3 className="text-lg font-medium text-[#424747] mb-1">Total Amount</h3>
                            <p className="text-3xl font-bold text-[#424747]">ETB {paymentStats.totalAmount.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4">
                <div>
                    <label htmlFor="statusFilter" className="block text-sm font-medium text-[#424747] mb-1">
                        Filter by Status
                    </label>
                    <select
                        id="statusFilter"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                    >
                        <option value="all">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Completed">Completed</option>
                        <option value="Failed">Failed</option>
                        <option value="Refunded">Refunded</option>
                    </select>
                </div>

                <div>
                    <label htmlFor="methodFilter" className="block text-sm font-medium text-[#424747] mb-1">
                        Filter by Method
                    </label>
                    <select
                        id="methodFilter"
                        value={methodFilter}
                        onChange={(e) => setMethodFilter(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                    >
                        <option value="all">All Methods</option>
                        <option value="Credit Card">Credit Card</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Mobile Payment">Mobile Payment</option>
                        <option value="Cash">Cash</option>
                    </select>
                </div>
            </div>

            {/* Payments Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Student & Course
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Amount
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Method
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredPayments.map((payment) => (
                                <tr key={payment._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div>
                                            <div className="text-sm font-medium text-gray-900">
                                                {payment.registration.student.firstName} {payment.registration.student.lastName}
                                            </div>
                                            <div className="text-sm text-gray-500">{payment.registration.course.title}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">
                                            ETB {payment.amount.toLocaleString()}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{payment.paymentMethod}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                                            {payment.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {formatDate(payment.createdAt)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => {
                                                    setSelectedPayment(payment)
                                                    setShowStatusModal(true)
                                                }}
                                                className="text-blue-600 hover:text-blue-900"
                                                title="Update Status"
                                            >
                                                <FaEdit size={14} />
                                            </button>
                                            {payment.status === "Pending" && (
                                                <button
                                                    onClick={() => handleProcessPayment(payment._id)}
                                                    className="text-green-600 hover:text-green-900"
                                                    title="Process Payment"
                                                >
                                                    <FaCheckCircle size={14} />
                                                </button>
                                            )}
                                            {payment.status === "Completed" && (
                                                <button
                                                    onClick={() => {
                                                        setSelectedPayment(payment)
                                                        setShowRefundModal(true)
                                                    }}
                                                    className="text-orange-600 hover:text-orange-900"
                                                    title="Refund Payment"
                                                >
                                                    <FaUndo size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Status Update Modal */}
            {showStatusModal && selectedPayment && (
                <StatusUpdateModal
                    payment={selectedPayment}
                    onClose={() => {
                        setShowStatusModal(false)
                        setSelectedPayment(null)
                    }}
                    onUpdate={handleStatusUpdate}
                />
            )}

            {/* Refund Modal */}
            {showRefundModal && selectedPayment && (
                <RefundModal
                    payment={selectedPayment}
                    onClose={() => {
                        setShowRefundModal(false)
                        setSelectedPayment(null)
                    }}
                    onRefund={handleRefund}
                />
            )}
        </div>
    )
}

// Status Update Modal Component
const StatusUpdateModal: React.FC<{
    payment: Payment
    onClose: () => void
    onUpdate: (paymentId: string, status: string, transactionId?: string, notes?: string) => void
}> = ({ payment, onClose, onUpdate }) => {
    const [status, setStatus] = useState(payment.status)
    const [transactionId, setTransactionId] = useState(payment.transactionId || "")
    const [notes, setNotes] = useState(payment.notes || "")

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        onUpdate(payment._id, status, transactionId || undefined, notes || undefined)
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
                <h3 className="text-xl font-bold text-[#424747] mb-4">Update Payment Status</h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                        >
                            <option value="Pending">Pending</option>
                            <option value="Completed">Completed</option>
                            <option value="Failed">Failed</option>
                            <option value="Refunded">Refunded</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Transaction ID (optional)</label>
                        <input
                            type="text"
                            value={transactionId}
                            onChange={(e) => setTransactionId(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                        />
                    </div>

                    <div className="flex justify-end space-x-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-[#424747] text-white rounded hover:bg-[#333]"
                        >
                            Update Status
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

// Refund Modal Component
const RefundModal: React.FC<{
    payment: Payment
    onClose: () => void
    onRefund: (paymentId: string, reason?: string) => void
}> = ({ payment, onClose, onRefund }) => {
    const [reason, setReason] = useState("")

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        onRefund(payment._id, reason || undefined)
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
                <h3 className="text-xl font-bold text-[#424747] mb-4">Refund Payment</h3>

                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">
                        <strong>Student:</strong> {payment.registration.student.firstName} {payment.registration.student.lastName}
                    </p>
                    <p className="text-sm text-gray-600">
                        <strong>Course:</strong> {payment.registration.course.title}
                    </p>
                    <p className="text-sm text-gray-600">
                        <strong>Amount:</strong> ETB {payment.amount.toLocaleString()}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Refund Reason (optional)</label>
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                            placeholder="Please provide a reason for the refund..."
                        />
                    </div>

                    <div className="flex justify-end space-x-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                        >
                            Process Refund
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default PaymentManagementTab