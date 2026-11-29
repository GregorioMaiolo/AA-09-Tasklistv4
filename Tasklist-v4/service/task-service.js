const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

exports.getAllTasks = (user) =>
    prisma.task.findMany({
        ...(user.role === 'admin'
            ? {}
            : {
                where: {
                    OR: [
                        { createdById: user.id },
                        { assignedToId: user.id }
                    ]
                }
            }),
        orderBy: [
            { done: 'asc' },
            { dueDate: 'asc' }
        ],
        include: {
            createdBy: {
                select: { id: true, email: true }
            },
            assignedTo: {
                select: { id: true, email: true }
            }
        }
    });

exports.getTaskById = (id) =>
    prisma.task.findUnique({ where: { id } });

exports.createTask = (task) =>
    prisma.task.create({ data: task });

exports.completeTask = (id) =>
    prisma.task.update({ where: { id }, data: { done: true } });

exports.deleteTask = (id) =>
    prisma.task.delete({ where: { id } });

exports.updateAssignment = (id, assignedToId) =>
    prisma.task.update({
        where: { id },
        data: { assignedToId }
    });
