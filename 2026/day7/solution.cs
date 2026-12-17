using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;

using Location = (double x, double y);

var path = Path.Combine("2026", "day7", "input.txt");
var input = await File.ReadAllLinesAsync(path);
var instructions = new List<LocationInstruction>();

foreach (var line in input)
{
    if (string.IsNullOrWhiteSpace(line))
        continue;

    var split = line.Split();
    LocationInstruction instruction = split[2] switch
    {
        "at" => CreateAbsolute(split),
        "between" => CreateBetween(split),
        _ => CreateOffset(split)
    };
    instructions.Add(instruction);
}

var shovel = CoordinateSolver.Solve(instructions, "SHOVEL");
var xLoc = CoordinateSolver.Solve(instructions, "X");
Console.WriteLine($"{shovel.x},{shovel.y}");
Console.WriteLine($"{xLoc.x},{xLoc.y}");

static LocationInstruction CreateAbsolute(string[] input)
{
    var (x, y) = ParseLocation(input[3]);
    return new(input[0], RelationKind.Absolute, "", "", x, y);
}

static LocationInstruction CreateBetween(string[] input)
{
    return new(input[0], RelationKind.Between, input[3], input[5], 0, 0);
}

static LocationInstruction CreateOffset(string[] input)
{
    var (x, y) = ParseLocation(input[2]);
    return new(input[0], RelationKind.Offset, input[4], "", x, y);
}

static Location ParseLocation(string value)
{
    var split = value.Split(',');
    return (int.Parse(split[0]), int.Parse(split[1]));
}

enum RelationKind
{
    Absolute,
    Offset,
    Between
}

record LocationInstruction(
    string Name,
    RelationKind Kind,
    string First,
    string Second,
    double X,
    double Y);

static class CoordinateSolver
{
    private const double Epsilon = 1e-10;

    public static Location Solve(
        List<LocationInstruction> instructions,
        string target)
    {
        if (!instructions.Any(instruction => instruction.Name == target))
            throw new InvalidOperationException($"No instruction defines location '{target}'.");

        var adjacency = new Dictionary<string, List<string>>();
        foreach (var instruction in instructions)
        {
            AddNode(adjacency, instruction.Name);
            foreach (var reference in GetReferences(instruction))
            {
                AddNode(adjacency, reference);
                adjacency[instruction.Name].Add(reference);
                adjacency[reference].Add(instruction.Name);
            }
        }

        var component = GetComponent(target, adjacency);
        List<string> names = [.. component];
        Dictionary<string, int> indexes = [];
        for (var i = 0; i < names.Count; i++)
            indexes.Add(names[i], i);

        var componentInstructions = instructions
            .Where(instruction => component.Contains(instruction.Name))
            .ToList();
        var matrix = new double[componentInstructions.Count, names.Count + 2];
        for (var row = 0; row < componentInstructions.Count; row++)
        {
            var instruction = componentInstructions[row];
            switch (instruction.Kind)
            {
                case RelationKind.Absolute:
                    // a = (x,y)
                    matrix[row, indexes[instruction.Name]] = 1;
                    matrix[row, names.Count] = instruction.X;
                    matrix[row, names.Count + 1] = instruction.Y;
                    break;
                case RelationKind.Offset:
                    // a = b + (x,y)
                    // a - b = (x,y)
                    matrix[row, indexes[instruction.Name]] = 1;
                    matrix[row, indexes[instruction.First]] = -1;
                    matrix[row, names.Count] = instruction.X;
                    matrix[row, names.Count + 1] = instruction.Y;
                    break;
                case RelationKind.Between:
                    // a = (b + c) / 2
                    // 2a = b + c
                    // 2a - b - c = (0,0)
                    matrix[row, indexes[instruction.Name]] = 2;
                    matrix[row, indexes[instruction.First]] -= 1;
                    matrix[row, indexes[instruction.Second]] -= 1;
                    break;
                default:
                    throw new ArgumentOutOfRangeException();
            }
        }

        var pivotRows = Reduce(matrix, names.Count);
        var targetIndex = indexes[target];
        var targetRow = pivotRows[targetIndex];
        if (targetRow < 0)
            throw new InvalidOperationException($"The coordinates of '{target}' are underdetermined.");

        for (var column = 0; column < names.Count; column++)
        {
            if (pivotRows[column] < 0 && Math.Abs(matrix[targetRow, column]) > Epsilon)
                throw new InvalidOperationException($"The coordinates of '{target}' are underdetermined.");
        }

        return (matrix[targetRow, names.Count], matrix[targetRow, names.Count + 1]);
    }

    private static void AddNode(Dictionary<string, List<string>> adjacency, string name)
    {
        if (!adjacency.ContainsKey(name))
            adjacency.Add(name, []);
    }

    private static HashSet<string> GetComponent(
        string target,
        Dictionary<string, List<string>> adjacency)
    {
        HashSet<string> component = [target];
        Stack<string> pending = [];
        pending.Push(target);

        while (pending.Count > 0)
        {
            var current = pending.Pop();
            foreach (var neighbor in adjacency[current])
            {
                if (component.Add(neighbor))
                    pending.Push(neighbor);
            }
        }

        return component;
    }

    private static IEnumerable<string> GetReferences(LocationInstruction instruction)
    {
        return instruction.Kind switch
        {
            RelationKind.Offset => [instruction.First],
            RelationKind.Between => [instruction.First, instruction.Second],
            _ => Array.Empty<string>()
        };
    }

    private static int[] Reduce(double[,] matrix, int variableCount)
    {
        var rowCount = matrix.GetLength(0);
        var pivotRows = new int[variableCount];
        Array.Fill(pivotRows, -1);
        var nextPivotRow = 0;

        for (var column = 0; column < variableCount && nextPivotRow < rowCount; column++)
        {
            var pivot = -1;
            var largest = Epsilon;
            for (var row = nextPivotRow; row < rowCount; row++)
            {
                var magnitude = Math.Abs(matrix[row, column]);
                if (magnitude > largest)
                {
                    largest = magnitude;
                    pivot = row;
                }
            }

            if (pivot < 0)
                continue;

            SwapRows(matrix, pivot, nextPivotRow);
            var divisor = matrix[nextPivotRow, column];
            for (var c = column; c < variableCount + 2; c++)
                matrix[nextPivotRow, c] /= divisor;

            for (var row = 0; row < rowCount; row++)
            {
                if (row == nextPivotRow)
                    continue;

                var factor = matrix[row, column];
                if (Math.Abs(factor) <= Epsilon)
                {
                    matrix[row, column] = 0;
                    continue;
                }

                for (var c = column; c < variableCount + 2; c++)
                    matrix[row, c] -= factor * matrix[nextPivotRow, c];
                matrix[row, column] = 0;
            }

            pivotRows[column] = nextPivotRow;
            nextPivotRow++;
        }

        for (var row = 0; row < rowCount; row++)
        {
            var hasCoefficient = false;
            for (var column = 0; column < variableCount; column++)
            {
                if (Math.Abs(matrix[row, column]) > Epsilon)
                {
                    hasCoefficient = true;
                    break;
                }
            }

            if (!hasCoefficient
                && (Math.Abs(matrix[row, variableCount]) > Epsilon
                    || Math.Abs(matrix[row, variableCount + 1]) > Epsilon))
            {
                throw new InvalidOperationException("The location instructions are inconsistent.");
            }
        }

        return pivotRows;
    }

    private static void SwapRows(double[,] matrix, int first, int second)
    {
        if (first == second)
            return;

        for (var column = 0; column < matrix.GetLength(1); column++)
        {
            (matrix[first, column], matrix[second, column]) =
                (matrix[second, column], matrix[first, column]);
        }
    }
}
